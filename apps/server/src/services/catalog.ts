// ============================================================
// 目录服务：医院 / 科室 / 医生 / 节假日 / 公告（路由与 Agent 工具共用）
// ============================================================
import { and, asc, desc, eq, inArray, like, or, sql } from 'drizzle-orm'
import type { Department, Doctor, Holiday, Hospital, ScheduleMode } from '@nitinol/shared'
import { schema, type Db } from '../db'
import { AppError } from '../utils'

const { hospitals, hospitalDepartments, departments, doctors, doctorSchedules, holidays, announcements } = schema

export function listDepartments(db: Db): Department[] {
  return db.select().from(departments).orderBy(asc(departments.sortOrder)).all().map((d) => ({
    id: d.id,
    name: d.name,
    icon: d.icon,
    note: d.note
  }))
}

export function listHospitals(db: Db, search = ''): Hospital[] {
  const s = search.trim()
  const rows = s
    ? db
        .select()
        .from(hospitals)
        .where(
          or(
            like(hospitals.name, `%${s}%`),
            like(hospitals.shortName, `%${s}%`),
            like(hospitals.district, `%${s}%`),
            like(hospitals.type, `%${s}%`),
            like(hospitals.level, `%${s}%`)
          )
        )
        .orderBy(asc(hospitals.distanceKm))
        .all()
    : db.select().from(hospitals).orderBy(asc(hospitals.distanceKm)).all()

  if (rows.length === 0) return []
  const hd = db.select().from(hospitalDepartments).all()
  const ann = db
    .select({ hospitalId: announcements.hospitalId, c: sql<number>`count(*)` })
    .from(announcements)
    .groupBy(announcements.hospitalId)
    .all()
  const annMap = new Map(ann.map((a) => [a.hospitalId, Number(a.c)]))

  return rows.map((h) => ({
    id: h.id,
    name: h.name,
    shortName: h.shortName,
    city: h.city,
    district: h.district,
    level: h.level,
    type: h.type,
    address: h.address,
    hotline: h.hotline,
    distanceKm: h.distanceKm,
    booking: h.booking as Hospital['booking'],
    tags: h.tags,
    openHours: h.openHours,
    holidayRule: h.holidayRule,
    departments: hd.filter((x) => x.hospitalId === h.id).map((x) => ({ deptId: x.deptId, location: x.location })),
    announcementCount: annMap.get(h.id) ?? 0
  }))
}

export function getHospital(db: Db, id: string): Hospital | null {
  return listHospitals(db).find((h) => h.id === id) ?? null
}

export function hospitalAnnouncements(db: Db, hospitalId?: string) {
  const base = db
    .select({
      id: announcements.id,
      hospitalId: announcements.hospitalId,
      hospitalName: hospitals.name,
      title: announcements.title,
      tag: announcements.tag,
      date: announcements.date,
      content: announcements.content
    })
    .from(announcements)
    .innerJoin(hospitals, eq(hospitals.id, announcements.hospitalId))
  const rows = hospitalId
    ? base.where(eq(announcements.hospitalId, hospitalId)).orderBy(desc(announcements.date)).all()
    : base.orderBy(desc(announcements.date)).limit(8).all()
  return rows
}

export function listHolidays(db: Db): Holiday[] {
  const today = new Date()
  const key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  const rows = db.select().from(holidays).where(sql`${holidays.to} >= ${key}`).orderBy(asc(holidays.from)).all()
  return rows.map((h) => ({
    id: h.id,
    name: h.name,
    from: h.from,
    to: h.to,
    period: `${h.from} — ${h.to}`.replaceAll('-', '/').slice(0, 30).replace(/(\d{4})\/(\d{2})\/(\d{2}) — (\d{4})\/(\d{2})\/(\d{2})/, (_m, y1, m1, d1, y2, m2, d2) => `${y1} 年 ${Number(m1)} 月 ${Number(d1)} 日 — ${Number(m2)} 月 ${Number(d2)} 日`)
  }))
}

export function isHolidayDate(db: Db, date: string): Holiday | null {
  const row = db.select().from(holidays).all().find((h) => date >= h.from && date <= h.to)
  return row ? { id: row.id, name: row.name, from: row.from, to: row.to, period: `${row.from} — ${row.to}` } : null
}

// ---------- 医生 ----------
function toDoctor(db: Db, d: typeof doctors.$inferSelect): Doctor {
  const h = db.select().from(hospitals).where(eq(hospitals.id, d.hospitalId)).get()
  const dept = db.select().from(departments).where(eq(departments.id, d.deptId)).get()
  const sched = db.select().from(doctorSchedules).where(eq(doctorSchedules.doctorId, d.id)).all()
  const schedule: Record<number, ScheduleMode> = {}
  for (const s of sched) schedule[s.weekday] = s.mode as ScheduleMode
  return {
    id: d.id,
    hospitalId: d.hospitalId,
    hospitalName: h?.name ?? '',
    hospitalShortName: h?.shortName ?? '',
    deptId: d.deptId,
    deptName: dept?.name ?? '',
    name: d.name,
    title: d.title,
    specialty: d.specialty,
    intro: d.intro,
    fee: d.fee,
    rating: d.rating,
    reviewCount: d.reviewCount,
    schedule
  }
}

export function listDoctors(db: Db, opts: { hospitalId?: string; deptId?: string; search?: string } = {}): Doctor[] {
  const conds = []
  if (opts.hospitalId) conds.push(eq(doctors.hospitalId, opts.hospitalId))
  if (opts.deptId) conds.push(eq(doctors.deptId, opts.deptId))
  const rows = conds.length
    ? db.select().from(doctors).where(and(...conds)).all()
    : db.select().from(doctors).all()
  let list = rows.map((d) => toDoctor(db, d))
  if (opts.search?.trim()) {
    const s = opts.search.trim()
    list = list.filter((d) => `${d.name}${d.specialty}${d.intro}`.includes(s))
  }
  return list
}

export function getDoctor(db: Db, id: string): Doctor | null {
  const row = db.select().from(doctors).where(eq(doctors.id, id)).get()
  return row ? toDoctor(db, row) : null
}

/** 按关键词找医生：姓名 / 专科 / 医院简称都试一遍 */
export function searchDoctorsFuzzy(db: Db, query: string): Doctor[] {
  const s = query.trim()
  if (!s) return []
  const rows = db
    .select()
    .from(doctors)
    .where(or(like(doctors.name, `%${s}%`), like(doctors.specialty, `%${s}%`)))
    .all()
  if (rows.length > 0) return rows.map((d) => toDoctor(db, d))
  const hs = db.select({ id: hospitals.id }).from(hospitals).where(or(like(hospitals.name, `%${s}%`), like(hospitals.shortName, `%${s}%`))).all()
  if (hs.length > 0) return listDoctors(db, { hospitalId: hs[0].id })
  return []
}

export function requireHospital(db: Db, id: string): Hospital {
  const h = getHospital(db, id)
  if (!h) throw new AppError(404, '没有找到这家医院')
  return h
}

export function requireDoctor(db: Db, id: string): Doctor {
  const d = getDoctor(db, id)
  if (!d) throw new AppError(404, '没有找到这位医生')
  return d
}

export function deptName(db: Db, id: string): string {
  return db.select({ name: departments.name }).from(departments).where(eq(departments.id, id)).get()?.name ?? ''
}

export function deptNames(db: Db, ids: string[]): Record<string, string> {
  if (ids.length === 0) return {}
  const rows = db.select().from(departments).where(inArray(departments.id, ids)).all()
  return Object.fromEntries(rows.map((d) => [d.id, d.name]))
}
