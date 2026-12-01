// ============================================================
// 个人数据路由：挂号 / 家庭成员 / 病历本 / 健康数据 / 心情晴雨表
// 全部要求登录，且按 session 的 userId 过滤（防 IDOR）
// ============================================================
import { Hono } from 'hono'
import { and, desc, eq } from 'drizzle-orm'
import {
  bookSchema,
  formatZodError,
  healthSchema,
  memberSchema,
  moodSchema,
  recordSchema,
  scoreMood,
  MOOD_LEVEL_META
} from '@nitinol/shared'
import { schema, type Db } from '../db'
import { AppError, newId } from '../utils'
import { requireUser } from '../middleware/auth'
import { ratePresets } from '../middleware/rateLimit'
import { bookAppointment, cancelAppointment, listAppointments } from '../services/booking'
import { resolvePatient } from '../services/booking'

const { appointments, members, medicalRecords, healthPoints, moodResults } = schema

export function meRoutes(db: Db) {
  const app = new Hono()

  // ---------- 我的挂号 ----------
  app.get('/appointments', ratePresets.read, (c) => {
    const u = requireUser(c)
    return c.json({ appointments: listAppointments(db, u.id) })
  })

  app.post('/appointments', ratePresets.write, async (c) => {
    const u = requireUser(c)
    const parsed = bookSchema.safeParse(await c.req.json().catch(() => ({})))
    if (!parsed.success) throw new AppError(400, formatZodError(parsed.error))
    const appt = bookAppointment(db, u.id, parsed.data)
    return c.json({ appointment: appt }, 201)
  })

  app.delete('/appointments/:id', ratePresets.write, (c) => {
    const u = requireUser(c)
    return c.json({ appointment: cancelAppointment(db, u.id, String(c.req.param('id'))) })
  })

  // ---------- 家庭成员 ----------
  app.get('/members', ratePresets.read, (c) => {
    const u = requireUser(c)
    return c.json({ members: db.select().from(members).where(eq(members.userId, u.id)).all() })
  })

  app.post('/members', ratePresets.write, async (c) => {
    const u = requireUser(c)
    const parsed = memberSchema.safeParse(await c.req.json().catch(() => ({})))
    if (!parsed.success) throw new AppError(400, formatZodError(parsed.error))
    const id = newId('m')
    db.insert(members)
      .values({ id, userId: u.id, ...parsed.data, createdAt: Date.now() })
      .run()
    return c.json({ member: db.select().from(members).where(eq(members.id, id)).get() }, 201)
  })

  app.delete('/members/:id', ratePresets.write, (c) => {
    const u = requireUser(c)
    const id = String(c.req.param('id'))
    const row = db.select().from(members).where(and(eq(members.id, id), eq(members.userId, u.id))).get()
    if (!row) throw new AppError(404, '没有找到这位家庭成员')
    db.delete(members).where(eq(members.id, id)).run()
    return c.json({ ok: true })
  })

  // ---------- 病历本 ----------
  app.get('/records', ratePresets.read, (c) => {
    const u = requireUser(c)
    const rows = db.select().from(medicalRecords).where(eq(medicalRecords.userId, u.id)).orderBy(desc(medicalRecords.date), desc(medicalRecords.createdAt)).all()
    return c.json({ records: rows })
  })

  app.post('/records', ratePresets.write, async (c) => {
    const u = requireUser(c)
    const parsed = recordSchema.safeParse(await c.req.json().catch(() => ({})))
    if (!parsed.success) throw new AppError(400, formatZodError(parsed.error))
    const id = newId('r')
    const d = parsed.data
    db.insert(medicalRecords)
      .values({
        id,
        userId: u.id,
        source: 'user',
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
    return c.json({ record: db.select().from(medicalRecords).where(eq(medicalRecords.id, id)).get() }, 201)
  })

  app.delete('/records/:id', ratePresets.write, (c) => {
    const u = requireUser(c)
    const id = String(c.req.param('id'))
    const row = db.select().from(medicalRecords).where(and(eq(medicalRecords.id, id), eq(medicalRecords.userId, u.id))).get()
    if (!row) throw new AppError(404, '没有找到这条记录')
    db.delete(medicalRecords).where(eq(medicalRecords.id, id)).run()
    return c.json({ ok: true })
  })

  // ---------- 健康数据 ----------
  app.get('/health', ratePresets.read, (c) => {
    const u = requireUser(c)
    const rows = db.select().from(healthPoints).where(eq(healthPoints.userId, u.id)).all()
    const sorted = rows.sort((a, b) => (a.date < b.date ? -1 : 1))
    return c.json({ points: sorted })
  })

  app.post('/health', ratePresets.write, async (c) => {
    const u = requireUser(c)
    const parsed = healthSchema.safeParse(await c.req.json().catch(() => ({})))
    if (!parsed.success) throw new AppError(400, formatZodError(parsed.error))
    const d = parsed.data
    if (d.weight === null && d.systolic === null && d.diastolic === null && d.heartRate === null) {
      throw new AppError(400, '至少填写一项数据')
    }
    const existing = db.select().from(healthPoints).where(and(eq(healthPoints.userId, u.id), eq(healthPoints.date, d.date))).get()
    if (existing) {
      db.update(healthPoints)
        .set({ weight: d.weight, systolic: d.systolic, diastolic: d.diastolic, heartRate: d.heartRate })
        .where(eq(healthPoints.id, existing.id))
        .run()
      return c.json({ point: db.select().from(healthPoints).where(eq(healthPoints.id, existing.id)).get() })
    }
    const id = newId('h')
    db.insert(healthPoints)
      .values({ id, userId: u.id, ...d })
      .run()
    return c.json({ point: db.select().from(healthPoints).where(eq(healthPoints.id, id)).get() }, 201)
  })

  app.delete('/health/:id', ratePresets.write, (c) => {
    const u = requireUser(c)
    const row = db.select().from(healthPoints).where(and(eq(healthPoints.id, String(c.req.param('id'))), eq(healthPoints.userId, u.id))).get()
    if (!row) throw new AppError(404, '没有找到这条数据')
    db.delete(healthPoints).where(eq(healthPoints.id, row.id)).run()
    return c.json({ ok: true })
  })

  // ---------- 心情晴雨表（确定性计分） ----------
  app.post('/mood', ratePresets.write, async (c) => {
    const u = requireUser(c)
    const parsed = moodSchema.safeParse(await c.req.json().catch(() => ({})))
    if (!parsed.success) throw new AppError(400, formatZodError(parsed.error))
    const { score, level } = scoreMood(parsed.data.answers)
    const id = newId('mo')
    db.insert(moodResults)
      .values({ id, userId: u.id, score, level, answers: parsed.data.answers, createdAt: Date.now() })
      .run()
    return c.json({ result: { id, score, level, meta: MOOD_LEVEL_META[level] } }, 201)
  })

  app.get('/mood/history', ratePresets.read, (c) => {
    const u = requireUser(c)
    const rows = db.select().from(moodResults).where(eq(moodResults.userId, u.id)).orderBy(desc(moodResults.createdAt)).limit(10).all()
    return c.json({ results: rows })
  })

  return app
}

// 供 Agent 工具复用
export { resolvePatient, bookAppointment, cancelAppointment, listAppointments }
