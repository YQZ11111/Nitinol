// ============================================================
// 聊天 store：SSE 事件流消费 + 客户端打字机（平滑流式）+ 提案确认 + 会话管理
// ============================================================
import { defineStore } from 'pinia'
import { api } from '@/api/client'
import { streamSSE } from '@/lib/http'
import type { AgentCard, ChatMessage, Conversation, Proposal, ToolTrace, UploadRef } from '@nitinol/shared'

export interface UiMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  cards: AgentCard[]
  traces: ToolTrace[]
  images: UploadRef[]
  suggestions: string[]
  proposals?: Proposal[]
  streaming: boolean
  error?: string
  planner?: 'llm' | 'rules'
  createdAt: number
}

export interface UiProposal extends Proposal {
  confirming?: boolean
}

// ---------- 打字机：把网络分块按稳定速率匀速上屏（模块级状态） ----------
let streamMsg: UiMessage | null = null
let streamBuf = ''
let streamDone = false
let streamFinal: ChatMessage | undefined
let ticker: ReturnType<typeof setInterval> | null = null

function stopTicker() {
  if (ticker) {
    clearInterval(ticker)
    ticker = null
  }
}

function resetStream() {
  streamMsg = null
  streamBuf = ''
  streamDone = false
  streamFinal = undefined
}

function finalizeStream() {
  const msg = streamMsg
  const final = streamFinal
  stopTicker()
  if (msg) {
    if (final) {
      // 文本以打字机揭示的为准（与服务端增量一致）；仅当从未收到增量时兜底
      if (final.text && !msg.text) msg.text = final.text
      msg.cards = final.cards?.length ? final.cards : msg.cards
      msg.traces = final.traces?.length ? final.traces : msg.traces
      msg.suggestions = final.suggestions ?? msg.suggestions
      msg.error = final.error
      msg.planner = final.planner ?? msg.planner
    }
    msg.streaming = false
  }
  resetStream()
}

function abortStream(msg: UiMessage | null) {
  stopTicker()
  if (msg) msg.streaming = false
  resetStream()
}

function ensureTicker() {
  if (ticker) return
  ticker = setInterval(() => {
    if (!streamMsg) {
      stopTicker()
      return
    }
    if (streamBuf.length > 0) {
      // 自适应速率：积压越多吐字越快，保证 1s 内基本追平
      const step = Math.max(2, Math.ceil(streamBuf.length / 10))
      streamMsg.text += streamBuf.slice(0, step)
      streamBuf = streamBuf.slice(step)
    } else if (streamDone) {
      finalizeStream()
    }
  }, 45)
}

export const useChatStore = defineStore('chat', {
  state: () => ({
    conversations: [] as Conversation[],
    activeId: '' as string,
    messages: [] as UiMessage[],
    proposals: {} as Record<string, UiProposal>,
    sending: false,
    loadedConversation: false,
    controller: null as AbortController | null,
    error: ''
  }),
  getters: {
    lastAssistant(state): UiMessage | undefined {
      return [...state.messages].reverse().find((m) => m.role === 'assistant')
    },
    hasMessages(state): boolean {
      return state.messages.length > 0
    }
  },
  actions: {
    async loadConversations() {
      const { conversations } = await api.conversations()
      this.conversations = conversations
      this.loadedConversation = true
    },
    async openConversation(id: string) {
      this.activeId = id
      const { messages } = await api.messages(id)
      this.messages = messages as UiMessage[]
      // 重建提案实时状态索引，刷新后仍可确认/忽略
      this.proposals = {}
      for (const m of this.messages) {
        for (const p of m.proposals ?? []) this.proposals[p.id] = { ...p }
      }
    },
    async newConversation(): Promise<string> {
      const { conversation } = await api.createConversation('')
      this.conversations.unshift(conversation)
      this.activeId = conversation.id
      this.messages = []
      this.proposals = {}
      return conversation.id
    },
    async ensureConversation(): Promise<string> {
      if (this.activeId) return this.activeId
      return this.newConversation()
    },
    async removeConversation(id: string) {
      await api.deleteConversation(id)
      this.conversations = this.conversations.filter((c) => c.id !== id)
      if (this.activeId === id) {
        this.activeId = ''
        this.messages = []
      }
    },

    stop() {
      this.controller?.abort()
    },

    async send(text: string, imageIds: string[] = []) {
      const value = text.trim()
      if (!value || this.sending) return
      const conversationId = await this.ensureConversation()
      this.error = ''
      this.sending = true

      // 上一条若还在打字，立即补完，避免状态串扰
      if (streamMsg) {
        if (streamBuf) streamMsg.text += streamBuf
        finalizeStream()
      }

      // 本地乐观插入用户消息
      const userMsg: UiMessage = {
        id: `local-${Date.now()}`,
        role: 'user',
        text: value,
        cards: [],
        traces: [],
        images: imageIds.map((id) => ({ id, url: `/api/uploads/${id}`, mime: 'image/*', name: 'image' })),
        suggestions: [],
        streaming: false,
        createdAt: Date.now()
      }
      this.messages.push(userMsg)

      // 占位的助手消息（思考动效 → 打字机流式）
      const assistantMsg: UiMessage = {
        id: 'pending',
        role: 'assistant',
        text: '',
        cards: [],
        traces: [],
        images: [],
        suggestions: [],
        streaming: true,
        createdAt: Date.now()
      }
      this.messages.push(assistantMsg)

      streamMsg = assistantMsg
      streamBuf = ''
      streamDone = false
      streamFinal = undefined

      this.controller = new AbortController()
      try {
        await streamSSE(
          '/api/chat',
          { conversationId, text: value, imageIds },
          (ev) => this.handleEvent(ev, assistantMsg),
          this.controller.signal
        )
      } catch (err) {
        if ((err as Error).name === 'AbortError') {
          abortStream(assistantMsg)
          assistantMsg.text = assistantMsg.text || '（已停止）'
        } else {
          abortStream(assistantMsg)
          assistantMsg.error = err instanceof Error ? err.message : '网络异常'
        }
      } finally {
        this.sending = false
        this.controller = null
        // SSE 结束但没等到 done（异常断开）：立即收尾；正在打字则交给 ticker 自然收尾
        if (assistantMsg.streaming && !streamDone) finalizeStream()
        if (assistantMsg.id === 'pending') assistantMsg.id = `local-assistant-${Date.now()}`
        this.loadConversations().catch(() => {})
      }
    },

    handleEvent(ev: { type: string } & Record<string, unknown>, assistantMsg: UiMessage) {
      switch (ev.type) {
        case 'meta': {
          assistantMsg.id = String(ev.messageId)
          assistantMsg.planner = ev.planner as 'llm' | 'rules'
          break
        }
        case 'status': {
          assistantMsg.traces.push(ev.trace as ToolTrace)
          break
        }
        case 'trace_update': {
          const trace = ev.trace as ToolTrace
          const idx = assistantMsg.traces.findIndex((t) => t.id === trace.id)
          if (idx !== -1) assistantMsg.traces[idx] = trace
          break
        }
        case 'text_delta': {
          streamBuf += String(ev.text)
          ensureTicker()
          break
        }
        case 'text_reset': {
          // LLM 中途失败降级规则引擎：丢弃半截文本，规则文本随后重打
          streamBuf = ''
          assistantMsg.text = ''
          break
        }
        case 'card': {
          assistantMsg.cards.push(ev.card as AgentCard)
          break
        }
        case 'proposal': {
          const p = ev.proposal as Proposal
          assistantMsg.proposals = [...(assistantMsg.proposals ?? []), p]
          this.proposals[p.id] = { ...p }
          break
        }
        case 'suggestions': {
          assistantMsg.suggestions = ev.items as string[]
          break
        }
        case 'done': {
          streamFinal = ev.message as ChatMessage | undefined
          streamDone = true
          ensureTicker()
          break
        }
        case 'error': {
          abortStream(assistantMsg)
          assistantMsg.error = String(ev.message)
          break
        }
      }
    },

    // ---------- 提案 ----------
    async confirmProposal(proposalId: string) {
      const p = this.proposals[proposalId]
      if (!p || p.status !== 'pending') return
      p.confirming = true
      try {
        const { proposal } = await api.confirmProposal(proposalId)
        p.status = 'confirmed'
        p.result = proposal.result as Proposal['result']
        // 结果卡片追加到当前对话末尾
        const card = proposal.result as AgentCard | undefined
        if (card) {
          const last = this.lastAssistant
          if (last) {
            last.cards.push(card)
          } else {
            this.messages.push({
              id: `local-result-${Date.now()}`,
              role: 'assistant',
              text: '已完成 ✅',
              cards: [card],
              traces: [],
              images: [],
              suggestions: [],
              streaming: false,
              createdAt: Date.now()
            })
          }
        }
        const { useAuthStore } = await import('./auth')
        await useAuthStore().refreshAll()
      } catch (err) {
        p.status = 'pending'
        this.error = err instanceof Error ? err.message : '确认失败'
      } finally {
        p.confirming = false
      }
    },
    async dismissProposal(proposalId: string) {
      const p = this.proposals[proposalId]
      if (!p || p.status !== 'pending') return
      try {
        await api.dismissProposal(proposalId)
        p.status = 'dismissed'
      } catch {
        /* 忽略 */
      }
    }
  }
})
