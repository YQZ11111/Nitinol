// ============================================================
// 对话路由：会话 CRUD + SSE 聊天流
// ============================================================
import { Hono } from 'hono'
import { streamSSE } from 'hono/streaming'
import { and, desc, eq, inArray } from 'drizzle-orm'
import { chatRequestSchema, conversationCreateSchema, conversationRenameSchema, formatZodError, type Proposal } from '@nitinol/shared'
import { schema, type Db } from '../db'
import { AppError } from '../utils'
import { getAuth, requireUser } from '../middleware/auth'
import { ratePresets } from '../middleware/rateLimit'
import { ensureConversation, runAgentTurn } from '../agent'
import type { DbMessage, DbProposal } from '../db/schema'

const { conversations, messages, proposals } = schema

/** 提案落库记录 → 前端 Proposal；待处理但已过期的直接标记为 expired */
function toProposal(row: DbProposal): Proposal {
  const status: Proposal['status'] =
    row.status === 'pending' && Date.now() > row.expiresAt ? 'expired' : (row.status as Proposal['status'])
  return {
    id: row.id,
    tool: row.tool as Proposal['tool'],
    title: row.title,
    summary: row.summary,
    details: row.details,
    status,
    createdAt: row.createdAt,
    expiresAt: row.expiresAt,
    result: row.result ?? undefined
  }
}

function toConversation(db: Db, row: typeof conversations.$inferSelect) {
  const count = db.select({ id: messages.id }).from(messages).where(eq(messages.conversationId, row.id)).all().length
  return {
    id: row.id,
    title: row.title || '新对话',
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    messageCount: count
  }
}

export function chatRoutes(db: Db) {
  const app = new Hono()

  // ---------- 会话列表 ----------
  app.get('/conversations', (c) => {
    const auth = getAuth(c)
    const rows = db.select().from(conversations).where(eq(conversations.ownerKey, auth.ownerKey)).orderBy(desc(conversations.updatedAt)).limit(50).all()
    return c.json({ conversations: rows.map((r) => toConversation(db, r)) })
  })

  app.post('/conversations', ratePresets.write, async (c) => {
    const auth = getAuth(c)
    const parsed = conversationCreateSchema.safeParse(await c.req.json().catch(() => ({})))
    if (!parsed.success) throw new AppError(400, formatZodError(parsed.error))
    const id = ensureConversation(db, auth.ownerKey)
    if (parsed.data.title) db.update(conversations).set({ title: parsed.data.title }).where(eq(conversations.id, id)).run()
    const row = db.select().from(conversations).where(eq(conversations.id, id)).get()!
    return c.json({ conversation: toConversation(db, row) }, 201)
  })

  app.patch('/conversations/:id', ratePresets.write, async (c) => {
    const auth = getAuth(c)
    const id = String(c.req.param('id'))
    const row = db.select().from(conversations).where(and(eq(conversations.id, id), eq(conversations.ownerKey, auth.ownerKey))).get()
    if (!row) throw new AppError(404, '对话不存在')
    const parsed = conversationRenameSchema.safeParse(await c.req.json().catch(() => ({})))
    if (!parsed.success) throw new AppError(400, formatZodError(parsed.error))
    db.update(conversations).set({ title: parsed.data.title }).where(eq(conversations.id, id)).run()
    return c.json({ conversation: toConversation(db, { ...row, title: parsed.data.title }) })
  })

  app.delete('/conversations/:id', ratePresets.write, (c) => {
    const auth = getAuth(c)
    const id = String(c.req.param('id'))
    const row = db.select().from(conversations).where(and(eq(conversations.id, id), eq(conversations.ownerKey, auth.ownerKey))).get()
    if (!row) throw new AppError(404, '对话不存在')
    db.delete(conversations).where(eq(conversations.id, id)).run()
    return c.json({ ok: true })
  })

  // ---------- 消息 ----------
  app.get('/conversations/:id/messages', (c) => {
    const auth = getAuth(c)
    const row = db.select().from(conversations).where(and(eq(conversations.id, c.req.param('id')), eq(conversations.ownerKey, auth.ownerKey))).get()
    if (!row) throw new AppError(404, '对话不存在')
    const msgs = db.select().from(messages).where(eq(messages.conversationId, row.id)).orderBy(messages.createdAt).all()
    // 写操作提案独立落库，按 messageId 回填到对应助手消息（刷新后仍可确认/忽略）
    const propRows = msgs.length
      ? db.select().from(proposals).where(inArray(proposals.messageId, msgs.map((m) => m.id))).all()
      : []
    const byMessage = new Map<string, Proposal[]>()
    for (const p of propRows) {
      const list = byMessage.get(p.messageId) ?? []
      list.push(toProposal(p))
      byMessage.set(p.messageId, list)
    }
    return c.json({
      conversation: toConversation(db, row),
      messages: msgs.map((m) => ({ ...toChatMessage(m), proposals: byMessage.get(m.id) ?? [] }))
    })
  })

  // ---------- SSE 聊天 ----------
  app.post('/chat', ratePresets.chat, async (c) => {
    const auth = getAuth(c)
    const parsed = chatRequestSchema.safeParse(await c.req.json().catch(() => ({})))
    if (!parsed.success) throw new AppError(400, formatZodError(parsed.error))

    // 校验图片归属
    const imageIds = parsed.data.imageIds ?? []
    if (imageIds.length > 0) {
      const { uploads } = schema
      for (const imgId of imageIds) {
        const row = db.select().from(uploads).where(eq(uploads.id, imgId)).get()
        if (!row || row.ownerKey !== auth.ownerKey) throw new AppError(404, '图片不存在或无权访问')
      }
    }

    const conversationId = ensureConversation(db, auth.ownerKey, parsed.data.conversationId)
    const abort = new AbortController()
    c.req.raw.signal.addEventListener('abort', () => abort.abort(), { once: true })

    return streamSSE(c, async (streamRef) => {
      try {
        for await (const ev of runAgentTurn({ db, auth, conversationId, userText: parsed.data.text, imageIds, signal: abort.signal })) {
          if (abort.signal.aborted) break
          await streamRef.writeSSE({ data: JSON.stringify(ev) })
        }
      } catch (err) {
        const status = (err as { status?: number }).status ?? 500
        await streamRef.writeSSE({
          data: JSON.stringify({ type: 'error', message: status === 404 ? '对话不存在' : '服务异常，请稍后再试', retryable: true })
        })
        await streamRef.writeSSE({ data: JSON.stringify({ type: 'done', finish: 'error' }) })
      }
    })
  })

  return app
}

export function toChatMessage(m: DbMessage) {
  return {
    id: m.id,
    role: m.role,
    text: m.text,
    cards: m.cards,
    traces: m.traces,
    images: m.images,
    suggestions: m.suggestions,
    error: m.error || undefined,
    planner: m.planner || undefined,
    createdAt: m.createdAt
  }
}
