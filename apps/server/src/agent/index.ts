// ============================================================
// Agent 主循环：护栏 → LLM（≤6 轮工具）→ 降级规则引擎 → 落库
// 以异步生成器形式产出事件，由 SSE 路由消费
// ============================================================
import type { AgentCard, ChatMessage, Proposal, ToolTrace } from '@nitinol/shared'
import { schema, type Db } from '../db'
import { and, desc, eq } from 'drizzle-orm'
import type { Auth } from '../middleware/auth'
import { newId } from '../utils'
import { buildSystemPrompt } from './prompt'
import { detectGuard } from './guardrails'
import { streamChat, LlmUnavailableError, type ChatMessageInput } from './llm'
import { toolByName, toolDefs, type ToolContext, type ToolOutcome } from './tools'
import { ruleRespond, type RuleState } from './planner-rules'
import { listAppointments } from '../services/booking'

const { conversations, messages, members } = schema

const MAX_TOOL_ROUNDS = 6
const HISTORY_LIMIT = 12

export type AgentEvent =
  | { type: 'meta'; messageId: string; conversationId: string; planner: 'llm' | 'rules' }
  | { type: 'status'; trace: ToolTrace }
  | { type: 'trace_update'; trace: ToolTrace }
  | { type: 'reasoning_delta'; text: string }
  | { type: 'text_delta'; text: string }
  | { type: 'text_reset' }
  | { type: 'proposal'; proposal: Proposal }
  | { type: 'card'; card: AgentCard }
  | { type: 'suggestions'; items: string[] }
  | { type: 'done'; messageId: string; finish: 'stop' | 'cancelled' | 'error'; message?: ChatMessage }
  | { type: 'error'; message: string; retryable: boolean }

interface RunOptions {
  db: Db
  auth: Auth
  conversationId: string
  userText: string
  imageIds: string[]
  signal?: AbortSignal
}

/** 跨回调/生成器的异步队列 */
class EventQueue {
  private items: AgentEvent[] = []
  private waiters: ((r: IteratorResult<AgentEvent>) => void)[] = []
  private closed = false

  push(ev: AgentEvent) {
    if (this.closed) return
    const w = this.waiters.shift()
    if (w) w({ value: ev, done: false })
    else this.items.push(ev)
  }

  close() {
    this.closed = true
    for (const w of this.waiters.splice(0)) w({ value: undefined, done: true })
  }

  async *iterate(): AsyncGenerator<AgentEvent> {
    for (;;) {
      if (this.items.length > 0) {
        const ev = this.items.shift()!
        yield ev
        if (ev.type === 'done') return
        continue
      }
      if (this.closed) return
      const next = await new Promise<IteratorResult<AgentEvent>>((resolve) => this.waiters.push(resolve))
      if (next.done) return
      yield next.value
      if (next.value.type === 'done') return
    }
  }
}

export async function* runAgentTurn(opts: RunOptions): AsyncGenerator<AgentEvent> {
  const { db, auth, signal } = opts
  const messageId = newId('msg')

  // ---------- 1. 校验对话归属 ----------
  const conv = db
    .select()
    .from(conversations)
    .where(and(eq(conversations.id, opts.conversationId), eq(conversations.ownerKey, auth.ownerKey)))
    .get()
  if (!conv) throw Object.assign(new Error('对话不存在'), { status: 404 })
  const state = (conv.state ?? {}) as RuleState

  // ---------- 2. 用户消息落库 ----------
  const images = opts.imageIds.map((id) => ({ id, url: `/api/uploads/${id}`, mime: 'image/*', name: 'image' }))
  const userMsgId = newId('msg')
  db.insert(messages)
    .values({ id: userMsgId, conversationId: conv.id, role: 'user', text: opts.userText, images, createdAt: Date.now() })
    .run()

  yield { type: 'meta', messageId, conversationId: conv.id, planner: 'llm' }

  // ---------- 3. 护栏先行（本地 <1ms，LLM 故障不影响兜底） ----------
  const guard = detectGuard(opts.userText)
  const guardCards: AgentCard[] = []
  if (guard.guide) {
    const g = guard.guide
    guardCards.push({ type: 'emergency', topic: g.id, title: g.title, urgency: g.urgency, hotline: '120', steps: g.steps, donts: g.donts, resources: g.resources })
  }
  if (guard.selfharm) {
    guardCards.push({
      type: 'emergency',
      topic: 'selfharm',
      title: '心理援助 · 你不是一个人',
      urgency: 'urgent',
      hotline: '12356',
      steps: [
        '拨打全国心理援助热线 12356（24 小时，免费）',
        '如果正处于危险中，请立即拨打 120 或告诉身边的人',
        '到最近医院的精神心理科 / 急诊就诊',
        '告诉一位你信任的人，让 TA 陪着你'
      ],
      donts: ['不要独自硬撑', '不要用酒精或药物麻痹自己']
    })
  }
  for (const card of guardCards) yield { type: 'card', card }

  // ---------- 4. 泵：LLM 循环在后台跑，事件进队列 ----------
  const q = new EventQueue()
  pump(q, opts, conv.id, userMsgId, messageId, state, guard).catch((err: unknown) => {
    // 双保险：pump 内部已捕获，这里兜底
    q.push({ type: 'error', message: '涅缇诺出了点小状况，请稍后再试。', retryable: true })
    q.push({ type: 'done', messageId, finish: 'error' })
    q.close()
    if (!signal?.aborted && err) console.error('[agent] pump crash:', err instanceof Error ? err.message : err)
  })
  yield* q.iterate()
}

async function pump(q: EventQueue, opts: RunOptions, conversationId: string, userMsgId: string, messageId: string, state: RuleState, guard: ReturnType<typeof detectGuard>) {
  const { db, auth, signal } = opts
  const traces: ToolTrace[] = []
  const cards: AgentCard[] = [...guardCardsOf(guard)]
  let fullText = ''
  let finish: 'stop' | 'cancelled' | 'error' = 'stop'
  let errorMessage = ''

  // 限流重试的可见状态：同一 trace 反复 update，前端只显示一行
  let retryTrace: ToolTrace | null = null
  const clearRetryTrace = () => {
    if (retryTrace) {
      retryTrace.status = 'done'
      q.push({ type: 'trace_update', trace: { ...retryTrace } })
      retryTrace = null
    }
  }

  try {
    // ---------- 历史 ----------
    const history = db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(desc(messages.createdAt))
      .limit(HISTORY_LIMIT)
      .all()
      .reverse()

    const apiMessages: ChatMessageInput[] = []
    const memberCount = auth.user ? db.select({ id: members.id }).from(members).where(eq(members.userId, auth.user.id)).all().length : 0
    const upcomingCount = auth.user ? listAppointments(db, auth.user.id).filter((a) => a.status === 'booked').length : 0
    apiMessages.push({ role: 'system', content: buildSystemPrompt({ user: auth.user, memberCount, upcomingCount }) })
    for (const m of history) {
      if (m.id === userMsgId) continue // 本次用户消息在下面手动 push（可能带护栏提示）
      if (m.role === 'user') {
        const imgNote = m.images.length ? `（附图片 ${m.images.length} 张）` : ''
        apiMessages.push({ role: 'user', content: `${m.text}${imgNote}`.trim() || imgNote })
      } else {
        const cardNote = m.cards.length ? `\n[已展示卡片：${m.cards.map((c) => c.type).join('、')}]` : ''
        apiMessages.push({ role: 'assistant', content: `${m.text}${cardNote}`.trim() || '…' })
      }
    }
    if (guard.guide) {
      apiMessages.push({
        role: 'system',
        content: `护栏提示：已检测到可能的紧急情况（${guard.guide!.title}），并已向用户展示急救指引卡。请用 2—3 句话安抚用户、强调立即行动（拨打 120 / 就近急诊），不要重复罗列步骤，不要调用工具。`
      })
    } else if (guard.selfharm) {
      apiMessages.push({
        role: 'system',
        content: '护栏提示：用户可能处于自伤风险中，已展示 12356 热线卡。请温和、不评判地表达关心，鼓励拨打热线与就诊精神心理科。不要追问细节，不要调用工具。'
      })
    }
    apiMessages.push({ role: 'user', content: opts.userText })

    // ---------- LLM 循环 ----------
    const toolCtx: ToolContext = {
      db,
      auth,
      conversationId,
      messageId,
      emitCard(card) {
        cards.push(card)
      }
    }

    let rounds = 0
    for (;;) {
      const res = await streamChat(
        {
          messages: apiMessages,
          tools: toolDefs(),
          signal,
          hasImage: opts.imageIds.length > 0,
          onRetry(attempt) {
            if (!retryTrace) {
              retryTrace = { id: `retry-${messageId}`, tool: 'llm_retry', label: '模型繁忙，正在自动重试', status: 'running' }
              traces.push(retryTrace) // 并入持久化轨迹
              q.push({ type: 'status', trace: { ...retryTrace } })
            } else {
              retryTrace.label = `模型繁忙，第 ${attempt + 1} 次重试…`
              q.push({ type: 'trace_update', trace: { ...retryTrace } })
            }
          }
        },
        {
          onText(delta) {
            fullText += delta
            q.push({ type: 'text_delta', text: delta })
          },
          onReasoning() {
            /* 思考过程默认不下发 */
          }
        }
      )
      clearRetryTrace()

      if (res.toolCalls.length === 0) {
        if (!fullText.trim()) fullText = res.text
        break
      }

      rounds++
      if (rounds > MAX_TOOL_ROUNDS) {
        if (!fullText.trim()) {
          fullText = '这个问题比较复杂，我先整理到这里。你可以换一种问法，或到挂号页直接操作。'
          q.push({ type: 'text_delta', text: fullText })
        }
        break
      }

      apiMessages.push({
        role: 'assistant',
        content: res.text || null,
        tool_calls: res.toolCalls.map((t) => ({ id: t.id, type: 'function' as const, function: { name: t.name, arguments: t.arguments } }))
      })

      for (const call of res.toolCalls) {
        const tool = toolByName(call.name)
        const trace: ToolTrace = { id: newId('tr'), tool: call.name, label: tool?.label ?? call.name, status: 'running' }
        traces.push(trace)
        q.push({ type: 'status', trace })
        let outcome: ToolOutcome
        if (!tool) {
          outcome = { data: `没有「${call.name}」这个工具，请从工具列表中选择。` }
        } else if (tool.needsAuth && !auth.user) {
          const card: AgentCard = { type: 'login_prompt', reason: '需要登录后才能使用' }
          outcome = { data: '该操作需要登录。请自然地提示用户先登录。', card }
        } else {
          let args: Record<string, unknown> = {}
          try {
            args = JSON.parse(call.arguments || '{}')
            outcome = await tool.execute(args, toolCtx)
          } catch (err) {
            if (err instanceof SyntaxError) {
              outcome = { data: '工具参数不是合法 JSON，请修正后重试。' }
            } else {
              const status = (err as { status?: number }).status ?? 500
              const msg = err instanceof Error ? err.message : '未知错误'
              outcome = { data: status < 500 ? `工具执行被拒绝：${msg}` : '工具执行出错，请告知用户稍后再试。' }
            }
          }
        }
        trace.status = 'done'
        q.push({ type: 'trace_update', trace })
        if (outcome.card) {
          // 防重复：护栏已推过的 emergency 卡（同 topic）不再重复推送
          const dup = cards.some((c) => c.type === 'emergency' && outcome.card?.type === 'emergency' && c.topic === outcome.card.topic)
          if (!dup) {
            cards.push(outcome.card)
            q.push({ type: 'card', card: outcome.card })
          }
        }
        if (outcome.proposal) q.push({ type: 'proposal', proposal: outcome.proposal })
        apiMessages.push({ role: 'tool', tool_call_id: call.id, content: outcome.data.slice(0, 1200) })
      }
    }

    if (signal?.aborted) finish = 'cancelled'

    if (!fullText.trim() && cards.length === 0) {
      fullText = '我在呢，可以详细说说你的情况吗？'
      q.push({ type: 'text_delta', text: fullText })
    }
  } catch (err) {
    if (signal?.aborted) {
      finish = 'cancelled'
      clearRetryTrace()
    } else if (err instanceof LlmUnavailableError) {
      // ---------- 降级规则引擎：丢弃 LLM 半截文本，保留已产出的真实卡片 ----------
      const rt = retryTrace as ToolTrace | null
      if (rt) {
        rt.label = '已切换到本地规则引擎'
        clearRetryTrace()
      }
      q.push({ type: 'meta', messageId, conversationId, planner: 'rules' })
      const outcome = ruleRespond(db, opts.userText, state)
      db.update(conversations).set({ state: outcome.state as Record<string, unknown>, updatedAt: Date.now() }).where(eq(conversations.id, conversationId)).run()
      const guardTopics = new Set(cards.filter((c) => c.type === 'emergency').map((c) => (c as { topic: string }).topic))
      const dedupCards = outcome.cards.filter((c) => !(c.type === 'emergency' && guardTopics.has(c.topic)))
      const saved = persistAssistant(db, conversationId, messageId, outcome.text, dedupCards, traces, 'rules', 'stop', '', outcome.suggestions)
      q.push({ type: 'text_reset' })
      q.push({ type: 'text_delta', text: outcome.text })
      for (const card of dedupCards) q.push({ type: 'card', card })
      q.push({ type: 'suggestions', items: outcome.suggestions })
      q.push({ type: 'done', messageId, finish: 'stop', message: saved })
      q.close()
      return
    } else {
      finish = 'error'
      errorMessage = err instanceof Error ? err.message : '未知错误'
      clearRetryTrace()
      const saved = persistAssistant(db, conversationId, messageId, fullText, cards, traces, 'llm', finish, errorMessage, [])
      q.push({ type: 'error', message: '涅缇诺出了点小状况，请稍后再试。', retryable: true })
      q.push({ type: 'done', messageId, finish, message: saved })
      q.close()
      return
    }
  }

  // ---------- 收尾 ----------
  db.update(conversations).set({ state: { phase: 'idle' } as Record<string, unknown>, updatedAt: Date.now() }).where(eq(conversations.id, conversationId)).run()
  const convRow = db.select().from(conversations).where(eq(conversations.id, conversationId)).get()
  if (convRow && !convRow.title) {
    db.update(conversations).set({ title: opts.userText.slice(0, 18) || '新对话' }).where(eq(conversations.id, conversationId)).run()
  }
  const suggestions = defaultSuggestions(cards)
  const saved = persistAssistant(db, conversationId, messageId, fullText, cards, traces, 'llm', finish, errorMessage, suggestions)
  if (suggestions.length) q.push({ type: 'suggestions', items: suggestions })
  q.push({ type: 'done', messageId, finish, message: saved })
  q.close()
}

function guardCardsOf(guard: ReturnType<typeof detectGuard>): AgentCard[] {
  const cards: AgentCard[] = []
  if (guard.guide) {
    const g = guard.guide
    cards.push({ type: 'emergency', topic: g.id, title: g.title, urgency: g.urgency, hotline: '120', steps: g.steps, donts: g.donts, resources: g.resources })
  }
  if (guard.selfharm) {
    cards.push({
      type: 'emergency',
      topic: 'selfharm',
      title: '心理援助 · 你不是一个人',
      urgency: 'urgent',
      hotline: '12356',
      steps: ['拨打全国心理援助热线 12356（24 小时，免费）', '如果正处于危险中，请立即拨打 120 或告诉身边的人', '到最近医院的精神心理科 / 急诊就诊', '告诉一位你信任的人，让 TA 陪着你'],
      donts: ['不要独自硬撑', '不要用酒精或药物麻痹自己']
    })
  }
  return cards
}

function persistAssistant(
  db: Db,
  conversationId: string,
  messageId: string,
  text: string,
  cards: AgentCard[],
  traces: ToolTrace[],
  planner: 'llm' | 'rules',
  finish: string,
  error: string,
  suggestions: string[]
): ChatMessage {
  const now = Date.now()
  if (finish === 'stop' || finish === 'cancelled') {
    db.insert(messages)
      .values({ id: messageId, conversationId, role: 'assistant', text, cards, traces, suggestions, error, planner, createdAt: now })
      .run()
    db.update(conversations).set({ updatedAt: now }).where(eq(conversations.id, conversationId)).run()
  }
  return {
    id: messageId,
    role: 'assistant',
    text,
    cards,
    traces,
    suggestions,
    error: error || undefined,
    planner,
    createdAt: now
  }
}

function defaultSuggestions(cards: AgentCard[]): string[] {
  const last = cards[cards.length - 1]
  if (!last) return ['说说我的症状', '附近有什么医院']
  switch (last.type) {
    case 'hospitals':
      return ['帮我预约挂号', '查看医院公告']
    case 'doctors':
      return ['帮我预约挂号', '查看节假日排班']
    case 'visit_summary':
      return last.data.level.key === 'red' ? [] : ['帮我预约挂号', '存入病历本']
    case 'holiday':
      return ['查看医院公告', '我要预约挂号']
    case 'announcements':
      return ['查看节假日排班', '我要预约挂号']
    case 'mood_quiz':
      return []
    case 'appointments':
      return last.items.some((a) => a.status === 'booked') ? ['帮我取消预约', '看看我的健康趋势'] : ['帮我预约挂号']
    case 'login_prompt':
      return ['去登录']
    default:
      return ['说说我的症状', '查看医院公告']
  }
}

export function ensureConversation(db: Db, ownerKey: string, conversationId?: string): string {
  if (conversationId) {
    const row = db
      .select()
      .from(conversations)
      .where(and(eq(conversations.id, conversationId), eq(conversations.ownerKey, ownerKey)))
      .get()
    if (row) return row.id
  }
  const id = newId('conv')
  const now = Date.now()
  db.insert(conversations).values({ id, ownerKey, title: '', state: { phase: 'idle' }, createdAt: now, updatedAt: now }).run()
  return id
}
