// ============================================================
// 提案确认：Agent 的写操作只生成提案，用户点击「确认」后在这里执行
// 执行时做二次校验（归属 / 余量 / 参数 Zod），防止提案过期后数据变化
// ============================================================
import { Hono } from 'hono'
import { and, eq } from 'drizzle-orm'
import { bookSchema, formatZodError, healthSchema, recordSchema } from '@nitinol/shared'
import { schema, type Db } from '../db'
import { AppError, newId } from '../utils'
import { requireUser } from '../middleware/auth'
import { ratePresets } from '../middleware/rateLimit'
import { bookAppointment, cancelAppointment, toAppointment } from '../services/booking'
import type { MedicalRecord, Proposal } from '@nitinol/shared'

const { proposals, medicalRecords, healthPoints } = schema

const PROPOSAL_TTL_MS = 15 * 60_000

export function proposalRoutes(db: Db) {
  const app = new Hono()

  app.post('/:id/confirm', ratePresets.write, async (c) => {
    const u = requireUser(c)
    const row = db.select().from(proposals).where(and(eq(proposals.id, String(c.req.param('id'))), eq(proposals.userId, u.id))).get()
    if (!row) throw new AppError(404, '没有找到这条提案')
    if (row.status !== 'pending') throw new AppError(409, '这条提案已经处理过了')
    if (Date.now() > row.expiresAt) {
      db.update(proposals).set({ status: 'expired' }).where(eq(proposals.id, row.id)).run()
      throw new AppError(410, '提案已过期，请重新和涅缇诺确认')
    }

    const args = row.args as Record<string, unknown>
    let result: Proposal['result']

    switch (row.tool) {
      case 'propose_appointment': {
        const parsed = bookSchema.safeParse(args)
        if (!parsed.success) throw new AppError(400, `预约信息有变化，请重新发起：${formatZodError(parsed.error)}`)
        try {
          const appt = bookAppointment(db, u.id, parsed.data)
          result = { type: 'appointments', items: [appt] }
        } catch (err) {
          // 余量被人抢走等场景：明确告知
          throw new AppError(409, err instanceof Error ? err.message : '预约失败，请重试')
        }
        break
      }
      case 'propose_cancel_appointment': {
        const id = String(args.id ?? '')
        const appt = cancelAppointment(db, u.id, id)
        result = { type: 'appointments', items: [appt] }
        break
      }
      case 'propose_save_record': {
        const parsed = recordSchema.safeParse(args)
        if (!parsed.success) throw new AppError(400, `记录信息不完整：${formatZodError(parsed.error)}`)
        const d = parsed.data
        const id = newId('r')
        db.insert(medicalRecords)
          .values({
            id,
            userId: u.id,
            source: 'ai',
            type: d.type,
            title: d.title,
            hospital: d.hospital,
            dept: d.dept,
            summary: d.summary,
            date: d.date || new Date().toISOString().slice(0, 10),
            attachments: d.attachments,
            createdAt: Date.now()
          })
          .run()
        const rec = db.select().from(medicalRecords).where(eq(medicalRecords.id, id)).get()
        result = { type: 'records', items: rec ? [{ ...rec, source: rec.source as MedicalRecord['source'], type: rec.type as MedicalRecord['type'] }] : [] }
        break
      }
      case 'propose_record_health': {
        const parsed = healthSchema.safeParse(args)
        if (!parsed.success) throw new AppError(400, `健康数据不完整：${formatZodError(parsed.error)}`)
        const d = parsed.data
        const existing = db.select().from(healthPoints).where(and(eq(healthPoints.userId, u.id), eq(healthPoints.date, d.date))).get()
        if (existing) {
          db.update(healthPoints)
            .set({ weight: d.weight, systolic: d.systolic, diastolic: d.diastolic, heartRate: d.heartRate })
            .where(eq(healthPoints.id, existing.id))
            .run()
        } else {
          db.insert(healthPoints).values({ id: newId('h'), userId: u.id, ...d }).run()
        }
        result = { type: 'health_trends', points: [], summary: '已记录，可在「个人中心 → 健康趋势」查看。' }
        break
      }
      default:
        throw new AppError(400, '未知的提案类型')
    }

    db.update(proposals).set({ status: 'confirmed', result }).where(eq(proposals.id, row.id)).run()
    const proposal: Proposal = {
      id: row.id,
      tool: row.tool as Proposal['tool'],
      title: row.title,
      summary: row.summary,
      details: row.details,
      status: 'confirmed',
      createdAt: row.createdAt,
      expiresAt: row.expiresAt,
      result
    }
    return c.json({ proposal })
  })

  app.post('/:id/dismiss', ratePresets.write, (c) => {
    const u = requireUser(c)
    const row = db.select().from(proposals).where(and(eq(proposals.id, String(c.req.param('id'))), eq(proposals.userId, u.id))).get()
    if (!row) throw new AppError(404, '没有找到这条提案')
    if (row.status === 'pending') {
      db.update(proposals).set({ status: 'dismissed' }).where(eq(proposals.id, row.id)).run()
    }
    return c.json({ ok: true })
  })

  return app
}

/** Agent 工具调用：创建提案（不执行） */
export function createProposal(
  db: Db,
  input: {
    userId: string
    conversationId: string
    messageId: string
    tool: string
    title: string
    summary: string
    details: { label: string; value: string }[]
    args: Record<string, unknown>
  }
): Proposal {
  const now = Date.now()
  const id = newId('pp')
  db.insert(proposals)
    .values({
      id,
      userId: input.userId,
      conversationId: input.conversationId,
      messageId: input.messageId,
      tool: input.tool,
      title: input.title,
      summary: input.summary,
      details: input.details,
      args: input.args,
      status: 'pending',
      createdAt: now,
      expiresAt: now + PROPOSAL_TTL_MS
    })
    .run()
  const row = db.select().from(proposals).where(eq(proposals.id, id)).get()!
  return {
    id: row.id,
    tool: row.tool as Proposal['tool'],
    title: row.title,
    summary: row.summary,
    details: row.details,
    status: 'pending',
    createdAt: row.createdAt,
    expiresAt: row.expiresAt
  }
}

export { toAppointment }
