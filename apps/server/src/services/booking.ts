// ============================================================
// 挂号服务：可约计算（排班 ∧ 窗口 ∧ 停诊 ∧ 节假日 ∧ 余量）、预约、取消
// ============================================================
import { and, eq, sql } from 'drizzle-orm'
import {
  BOOKING_WINDOW_DAYS,
  MINUTES_PER_PATIENT,
  SLOTS,
  addDays,
  formatCn,
  isDateKey,
  parseDateKey,
  slotLabel as fmtSlotLabel,
  toDateKey,
  weekdayOf
} from '@nitinol/shared'
import type { Appointment, DoctorAvailability, DayAvailability, Patient, Slot } from '@nitinol/shared'
import { schema, type Db } from '../db'
import { AppError, newId } from '../utils'
import { isHolidayDate, requireDoctor } from './catalog'

const { appointments, doctorSchedules, scheduleExceptions, members, users } = schema

export function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

/** 排队号 → 预计叫号时间（时段开始 + (排队号-1) × 平均问诊分钟） */
export function estimateCallTime(date: string, slot: Slot, queueNo: number, now: Date = new Date()): string {
  const base = parseDateKey(date)
  base.setHours(SLOTS[slot].startHour, SLOTS[slot].startMinute, 0, 0)
  const est = new Date(base.getTime() + (queueNo - 1) * MINUTES_PER_PATIENT * 60000)
  // 若估算时间已过（今天且时段已开诊），按当前时间顺延
  if (est.getTime() < now.getTime()) return `${pad2(now.getHours())}:${pad2(now.getMinutes() + 5)}`
  return `${pad2(est.getHours())}:${pad2(est.getMinutes())}`
}

/** 单医生单日可约情况 */
export function dayAvailability(db: Db, doctorId: string, date: string): DayAvailability {
  if (!isDateKey(date)) throw new AppError(400, '日期格式应为 YYYY-MM-DD')
  const d = parseDateKey(date)
  const weekday = d.getDay()
  const today = toDateKey(new Date())
  const diffDays = Math.round((parseDateKey(date).getTime() - parseDateKey(today).getTime()) / 86400000)

  const sched = db.select().from(doctorSchedules).where(and(eq(doctorSchedules.doctorId, doctorId), eq(doctorSchedules.weekday, weekday))).get()
  const exception = db.select().from(scheduleExceptions).where(and(eq(scheduleExceptions.doctorId, doctorId), eq(scheduleExceptions.date, date))).get()
  const holiday = isHolidayDate(db, date)
  const outOfWindow = diffDays < 0 || diffDays >= BOOKING_WINDOW_DAYS

  const counts = db
    .select({ slot: appointments.slot, c: sql<number>`count(*)` })
    .from(appointments)
    .where(and(eq(appointments.doctorId, doctorId), eq(appointments.date, date), eq(appointments.status, 'booked')))
    .groupBy(appointments.slot)
    .all()
  const bookedAm = Number(counts.find((x) => x.slot === 'am')?.c ?? 0)
  const bookedPm = Number(counts.find((x) => x.slot === 'pm')?.c ?? 0)

  let reason: string | undefined
  let amOpen = !!sched && ['am', 'all'].includes(sched.mode)
  let pmOpen = !!sched && ['pm', 'all'].includes(sched.mode)
  if (exception) {
    amOpen = pmOpen = false
    reason = `${exception.reason}（${date}）`
  } else if (holiday && holiday.name !== '国庆节') {
    // 演示规则：节假日普通门诊停诊（国庆除外，演示半天门诊）
    if (sched) {
      amOpen = false
      pmOpen = false
      reason = `节假日（${holiday.name}）普通门诊停诊`
    }
  } else if (outOfWindow) {
    amOpen = pmOpen = false
    reason = diffDays < 0 ? '日期已过' : `仅可预约 ${BOOKING_WINDOW_DAYS} 天内`
  }

  const remainingAm = amOpen && !outOfWindow && !exception ? Math.max(0, sched!.capacityAm - bookedAm) : 0
  const remainingPm = pmOpen && !outOfWindow && !exception ? Math.max(0, sched!.capacityPm - bookedPm) : 0
  if (!reason && !amOpen && !pmOpen && !sched) reason = '当日无门诊'
  if (!reason && amOpen && remainingAm === 0 && pmOpen && remainingPm === 0) reason = '已约满'
  else if (!reason && amOpen && remainingAm === 0 && !pmOpen) reason = '上午已约满'
  else if (!reason && pmOpen && remainingPm === 0 && !amOpen) reason = '下午已约满'

  return {
    date,
    weekday: weekdayOf(date),
    weekdayIndex: weekday,
    label: formatCn(date),
    isToday: date === today,
    isHoliday: !!holiday,
    holidayName: holiday?.name,
    am: amOpen && remainingAm > 0,
    pm: pmOpen && remainingPm > 0,
    remainingAm,
    remainingPm,
    reason
  }
}

/** 医生未来 n 天可约窗口 */
export function doctorWindow(db: Db, doctorId: string, days = BOOKING_WINDOW_DAYS): DoctorAvailability & { window: DayAvailability[] } {
  const doctor = requireDoctor(db, doctorId)
  const today = new Date()
  const window = Array.from({ length: days }, (_, i) => dayAvailability(db, doctorId, toDateKey(addDays(today, i))))
  const bookable = window.filter((w) => w.am || w.pm)
  return {
    ...doctor,
    available: bookable.length > 0,
    remaining: bookable.reduce((s, w) => s + w.remainingAm + w.remainingPm, 0),
    reason: bookable.length === 0 ? '近两周无号源' : undefined,
    window
  }
}

/** 某科室某天所有可约医生 */
export function doctorsForDay(db: Db, hospitalId: string, deptId: string | undefined, date: string, slot: Slot | undefined): DoctorAvailability[] {
  const doctors = db
    .select()
    .from(schema.doctors)
    .where(deptId ? and(eq(schema.doctors.hospitalId, hospitalId), eq(schema.doctors.deptId, deptId)) : eq(schema.doctors.hospitalId, hospitalId))
    .all()
  return doctors
    .map((d) => {
      const day = dayAvailability(db, d.id, date)
      const slotOpen = slot ? (slot === 'am' ? day.am : day.pm) : day.am || day.pm
      const remaining = slot ? (slot === 'am' ? day.remainingAm : day.remainingPm) : day.remainingAm + day.remainingPm
      return {
        ...toAvailability(db, d.id),
        available: slotOpen,
        remaining,
        reason: day.reason ?? (slotOpen ? undefined : '该时段无号')
      }
    })
    .sort((a, b) => Number(b.available) - Number(a.available) || b.remaining - a.remaining)
}

function toAvailability(db: Db, doctorId: string): Omit<DoctorAvailability, 'available' | 'remaining' | 'reason'> {
  const doc = requireDoctor(db, doctorId)
  return { ...doc }
}

// ---------- 预约 / 取消 ----------
export function resolvePatient(db: Db, userId: string, patientId: string): Patient {
  if (patientId === 'self') {
    const u = db.select().from(users).where(eq(users.id, userId)).get()
    if (!u) throw new AppError(401, '请先登录')
    return { id: 'self', name: u.name, relation: '本人', gender: u.gender as Patient['gender'], birthYear: u.birthYear, phone: u.phone }
  }
  const m = db.select().from(members).where(and(eq(members.id, patientId), eq(members.userId, userId))).get()
  if (!m) throw new AppError(404, '没有找到这位就诊人')
  return { id: m.id, name: m.name, relation: m.relation, gender: m.gender as Patient['gender'], birthYear: m.birthYear, phone: m.phone }
}

export function bookAppointment(
  db: Db,
  userId: string,
  input: { doctorId: string; date: string; slot: Slot; patientId: string }
): Appointment {
  const doctor = requireDoctor(db, input.doctorId)
  const day = dayAvailability(db, input.doctorId, input.date)
  const open = input.slot === 'am' ? day.am : day.pm
  if (!open) {
    throw new AppError(409, day.reason ?? '该时段不可预约，请换一个时间')
  }
  const patient = resolvePatient(db, userId, input.patientId)

  const booked = db
    .select({ c: sql<number>`count(*)` })
    .from(appointments)
    .where(and(eq(appointments.doctorId, input.doctorId), eq(appointments.date, input.date), eq(appointments.slot, input.slot), eq(appointments.status, 'booked')))
    .get()
  const queueNo = Number(booked?.c ?? 0) + 1

  const id = newId('ap')
  db.transaction((tx) => {
    tx.insert(appointments)
      .values({
        id,
        userId,
        hospitalId: doctor.hospitalId,
        deptId: doctor.deptId,
        doctorId: doctor.id,
        date: input.date,
        slot: input.slot,
        patientId: patient.id,
        patientName: patient.name,
        patientRelation: patient.relation,
        fee: doctor.fee,
        queueNo,
        estimatedTime: estimateCallTime(input.date, input.slot, queueNo),
        status: 'booked',
        createdAt: Date.now()
      })
      .run()
  })

  return toAppointment(db, id)
}

export function cancelAppointment(db: Db, userId: string, id: string): Appointment {
  const row = db.select().from(appointments).where(and(eq(appointments.id, id), eq(appointments.userId, userId))).get()
  if (!row) throw new AppError(404, '没有找到这条挂号记录')
  if (row.status !== 'booked') throw new AppError(409, '该预约已取消')
  db.update(appointments).set({ status: 'cancelled' }).where(eq(appointments.id, id)).run()
  return toAppointment(db, id)
}

export function toAppointment(db: Db, id: string): Appointment {
  const row = db.select().from(appointments).where(eq(appointments.id, id)).get()
  if (!row) throw new AppError(404, '没有找到这条挂号记录')
  const doctor = requireDoctor(db, row.doctorId)
  const hospital = doctor.hospitalName
  const dept = doctor.deptName
  return {
    id: row.id,
    hospitalId: row.hospitalId,
    hospitalName: hospital,
    deptId: row.deptId,
    deptName: dept,
    doctorId: row.doctorId,
    doctorName: doctor.name,
    doctorTitle: doctor.title,
    date: row.date,
    weekday: weekdayOf(row.date),
    slot: row.slot as Slot,
    slotLabel: fmtSlotLabel(row.slot as Slot),
    location: `${hospital}（${doctor.hospitalShortName}）`,
    patient: { id: row.patientId, name: row.patientName, relation: row.patientRelation, gender: '保密', birthYear: '', phone: '' },
    fee: row.fee,
    queueNo: row.queueNo,
    estimatedTime: row.estimatedTime,
    status: row.status as Appointment['status'],
    createdAt: row.createdAt
  }
}

export function listAppointments(db: Db, userId: string): Appointment[] {
  const rows = db.select({ id: appointments.id }).from(appointments).where(eq(appointments.userId, userId)).all()
  return rows
    .map((r) => {
      try {
        return toAppointment(db, r.id)
      } catch {
        return null
      }
    })
    .filter((a): a is Appointment => a !== null)
    .sort((a, b) => b.createdAt - a.createdAt)
}
