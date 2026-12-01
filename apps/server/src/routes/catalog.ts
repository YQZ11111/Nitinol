// ============================================================
// 目录路由：医院 / 科室 / 医生 / 节假日 / 公告（公开只读）
// ============================================================
import { Hono } from 'hono'
import {
  deptNames,
  hospitalAnnouncements,
  isHolidayDate,
  listDepartments,
  listDoctors,
  listHolidays,
  listHospitals,
  requireDoctor,
  requireHospital
} from '../services/catalog'
import { dayAvailability, doctorWindow, doctorsForDay } from '../services/booking'
import { BOOKING_WINDOW_DAYS, addDays, toDateKey } from '@nitinol/shared'
import type { Db } from '../db'

export function catalogRoutes(db: Db) {
  const app = new Hono()

  app.get('/hospitals', (c) => {
    const q = c.req.query('q') ?? ''
    return c.json({ hospitals: listHospitals(db, q) })
  })

  app.get('/hospitals/:id', (c) => {
    return c.json({ hospital: requireHospital(db, String(c.req.param('id'))) })
  })

  app.get('/hospitals/:id/announcements', (c) => {
    return c.json({ announcements: hospitalAnnouncements(db, String(c.req.param('id'))) })
  })

  app.get('/departments', (c) => {
    return c.json({ departments: listDepartments(db) })
  })

  app.get('/holidays', (c) => {
    const date = c.req.query('date')
    return c.json({ holiday: date ? isHolidayDate(db, date) : null, holidays: listHolidays(db) })
  })

  /** 医生列表（可带日期/时段过滤出可约状态） */
  app.get('/doctors', (c) => {
    const hospitalId = c.req.query('hospitalId') || undefined
    const deptId = c.req.query('deptId') || undefined
    const q = c.req.query('q') || undefined
    const date = c.req.query('date') || undefined
    const slot = c.req.query('slot') as 'am' | 'pm' | undefined

    if (!hospitalId && !q) {
      return c.json({ doctors: listDoctors(db, { deptId }) })
    }
    if (date) {
      // 带可约状态
      const doctors = listDoctors(db, { hospitalId, deptId, search: q })
      return c.json({ doctors: doctorsForDay(db, hospitalId!, deptId, date, slot) })
    }
    return c.json({ doctors: listDoctors(db, { hospitalId, deptId, search: q }) })
  })

  app.get('/doctors/:id/schedule', (c) => {
    const doctor = requireDoctor(db, String(c.req.param('id')))
    const days = Math.min(30, Math.max(1, Number(c.req.query('days') || BOOKING_WINDOW_DAYS)))
    const win = doctorWindow(db, doctor.id, days)
    const start = toDateKey(new Date())
    const dates = Array.from({ length: days }, (_, i) => toDateKey(addDays(new Date(), i)))
    const dayList = dates.map((d) => dayAvailability(db, doctor.id, d))
    void win
    return c.json({ doctor, days: dayList, startDate: start })
  })

  return app
}
