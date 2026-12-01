// ============================================================
// 业务单测：挂号可约计算 / 排队号 / 护栏 / 心情计分 / 日期工具 / 密码
// 全部跑在内存 SQLite 上，不碰演示库
// ============================================================
import { describe, expect, it, beforeAll } from 'vitest'
import { connectMemory, schema } from '../src/db'
import type { Db } from '../src/db'
import { runMigrations } from '../src/db/migrate'
import { DEPT_CATALOG, SLOTS, MOOD_QUESTIONS, scoreMood, addDays, toDateKey, daysBetween, nextDays, isDateKey, maskPhone } from '@nitinol/shared'
import { dayAvailability, bookAppointment, cancelAppointment, estimateCallTime, resolvePatient } from '../src/services/booking'
import { detectGuard } from '../src/agent/guardrails'
import { hashPassword, verifyPassword, newId } from '../src/utils'
import { ruleRespond } from '../src/agent/planner-rules'

let db: Db
const today = toDateKey(new Date())

beforeAll(() => {
  db = connectMemory()
  runMigrations(db)
  // 种子：1 医院 2 科室 2 医生
  db.transaction((tx) => {
    tx.insert(schema.departments).values(DEPT_CATALOG.map((d, i) => ({ ...d, sortOrder: i }))).run()
    tx.insert(schema.hospitals).values({
      id: 'hT', name: '测试医院', shortName: '测医', city: '滨江市', district: '测试区', level: '三级', type: '综合医院',
      address: '测试路 1 号', hotline: '000-0000', distanceKm: 1, booking: 'internal', tags: [],
      openHours: '', holidayRule: ''
    }).run()
    tx.insert(schema.hospitalDepartments).values([
      { hospitalId: 'hT', deptId: 'd01', location: '1F' },
      { hospitalId: 'hT', deptId: 'd11', location: 'EF' }
    ]).run()
    tx.insert(schema.doctors).values([
      { id: 'docT1', hospitalId: 'hT', deptId: 'd01', name: '张三', title: '主任医师', specialty: '内科', intro: '', fee: 50, rating: 4.9, reviewCount: 100 },
      { id: 'docT2', hospitalId: 'hT', deptId: 'd01', name: '李四', title: '主治医师', specialty: '内科', intro: '', fee: 20, rating: 4.5, reviewCount: 50 }
    ]).run()
  })
})

function setSchedule(doctorId: string, weekday: number, mode: 'am' | 'pm' | 'all') {
  db.insert(schema.doctorSchedules)
    .values({ doctorId, weekday, mode, capacityAm: SLOTS.am.capacity, capacityPm: SLOTS.pm.capacity })
    .onConflictDoUpdate({
      target: [schema.doctorSchedules.doctorId, schema.doctorSchedules.weekday],
      set: { mode }
    })
    .run()
}

async function makeUser(name = '测试用户') {
  const id = newId('u')
  db.insert(schema.users).values({
    id, phone: `138${Math.floor(Math.random() * 1e8).toString().padStart(8, '0')}`, name,
    passwordHash: await hashPassword('test12345678'), createdAt: Date.now()
  }).run()
  return id
}

describe('日期工具', () => {
  it('toDateKey/parseDateKey 往返一致（本地时区，不受 UTC 影响）', () => {
    const d = new Date(2026, 10, 29, 23, 30) // 11 月 29 日 23:30
    expect(toDateKey(d)).toBe('2026-11-29')
    expect(toDateKey(parseSafe('2026-11-29'))).toBe('2026-11-29')
  })
  it('daysBetween / nextDays / isDateKey / maskPhone', () => {
    expect(daysBetween('2026-11-29', '2026-12-02')).toBe(3)
    expect(nextDays(3).length).toBe(3)
    expect(nextDays(3)[0].isToday).toBe(true)
    expect(isDateKey('2026-02-30')).toBe(false) // 2 月 30 日不存在
    expect(isDateKey('2026-11-29')).toBe(true)
    expect(maskPhone('13800138000')).toBe('138****8000')
  })
})

function parseSafe(key: string) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

describe('可约计算', () => {
  it('有排班且在窗口内 → 可约；无排班 → 不可约', () => {
    const tomorrow = toDateKey(addDays(new Date(), 1))
    const wd = parseSafe(tomorrow).getDay()
    db.delete(schema.doctorSchedules).run()
    setSchedule('docT1', wd, 'all')
    setSchedule('docT2', (wd + 1) % 7, 'all') // 李四只在别的工作

    const okDay = dayAvailability(db, 'docT1', tomorrow)
    expect(okDay.am).toBe(true)
    expect(okDay.pm).toBe(true)
    expect(okDay.remainingAm).toBe(SLOTS.am.capacity)

    const noDay = dayAvailability(db, 'docT2', tomorrow)
    expect(noDay.am).toBe(false)
    expect(noDay.reason).toBeTruthy()
  })

  it('窗口外（16 天后）不可约', () => {
    setSchedule('docT1', 1, 'all')
    const far = toDateKey(addDays(new Date(), 16))
    const day = dayAvailability(db, 'docT1', far)
    expect(day.am).toBe(false)
    expect(day.reason).toContain('14 天')
  })

  it('停诊例外覆盖排班', () => {
    const d2 = toDateKey(addDays(new Date(), 2))
    db.insert(schema.scheduleExceptions).values({ id: 'ex1', doctorId: 'docT1', date: d2, reason: '学术会议停诊' }).run()
    const day = dayAvailability(db, 'docT1', d2)
    expect(day.am).toBe(false)
    expect(day.reason).toContain('学术会议')
    db.delete(schema.scheduleExceptions).run()
  })
})

describe('预约与排队号', () => {
  it('连续预约排队号递增，预计叫号按 8 分钟/人推算', async () => {
    const userId = await makeUser()
    const target = toDateKey(addDays(new Date(), 1))
    const wd = parseSafe(target).getDay()
    db.delete(schema.doctorSchedules).run()
    setSchedule('docT1', wd, 'all')

    const a1 = bookAppointment(db, userId, { doctorId: 'docT1', date: target, slot: 'am', patientId: 'self' })
    expect(a1.queueNo).toBe(1)
    expect(a1.status).toBe('booked')
    const a2 = bookAppointment(db, userId, { doctorId: 'docT1', date: target, slot: 'am', patientId: 'self' })
    expect(a2.queueNo).toBe(2)
    expect(a2.estimatedTime).toBe(estimateCallTime(target, 'am', 2))
    // 取消后不影响队列号（按已确认计数）
    cancelAppointment(db, userId, a1.id)
    const a3 = bookAppointment(db, userId, { doctorId: 'docT1', date: target, slot: 'am', patientId: 'self' })
    expect(a3.queueNo).toBe(2)
  })

  it('约满后拒绝预约', async () => {
    db.delete(schema.appointments).run() // 清掉前面测试留下的预约，隔离状态
    const userId = await makeUser()
    const target = toDateKey(addDays(new Date(), 1))
    const wd = parseSafe(target).getDay()
    db.delete(schema.doctorSchedules).run()
    db.insert(schema.doctorSchedules).values({ doctorId: 'docT1', weekday: wd, mode: 'am', capacityAm: 1, capacityPm: 0 }).run()
    bookAppointment(db, userId, { doctorId: 'docT1', date: target, slot: 'am', patientId: 'self' })
    expect(() => bookAppointment(db, userId, { doctorId: 'docT1', date: target, slot: 'am', patientId: 'self' })).toThrow(/约满|不可预约/)
  })

  it('就诊人解析：self / 家庭成员 / 越权', async () => {
    const userId = await makeUser('有家室')
    const memberId = newId('m')
    db.insert(schema.members).values({ id: memberId, userId, name: '王秀兰', relation: '母亲', createdAt: Date.now() }).run()
    expect(resolvePatient(db, userId, 'self').relation).toBe('本人')
    expect(resolvePatient(db, userId, memberId).name).toBe('王秀兰')
    const otherUser = await makeUser('别人')
    expect(() => resolvePatient(db, otherUser, memberId)).toThrow() // 不能用别人的家庭成员
  })
})

describe('安全护栏', () => {
  it('蛇咬伤 → 蛇伤卡（critical）', () => {
    const g = detectGuard('我在公园被蛇咬了一口')
    expect(g.kind).toBe('snake')
    expect(g.guide?.urgency).toBe('critical')
    expect(g.guide?.resources?.length).toBeGreaterThan(0)
  })
  it('胸痛 → 急症卡', () => {
    expect(detectGuard('突然胸痛得厉害').kind).toBe('chest')
  })
  it('自伤风险 → 12356', () => {
    const g = detectGuard('最近不想活了')
    expect(g.selfharm).toBe(true)
    expect(g.guide).toBeUndefined()
  })
  it('普通症状不触发', () => {
    expect(detectGuard('咳嗽三天了').kind).toBeNull()
    expect(detectGuard('今天天气不错').selfharm).toBe(false)
  })
})

describe('心情晴雨表计分', () => {
  it('全 0 → sunny；全 3 → rainy；边界', () => {
    const answers = MOOD_QUESTIONS.map((q) => ({ questionId: q.id, score: 0 }))
    expect(scoreMood(answers)).toMatchObject({ score: 0, level: 'sunny' })
    const answers3 = MOOD_QUESTIONS.map((q) => ({ questionId: q.id, score: 3 }))
    expect(scoreMood(answers3)).toMatchObject({ score: 12, level: 'rainy' })
    const answers2 = MOOD_QUESTIONS.map((q) => ({ questionId: q.id, score: 2 }))
    expect(scoreMood(answers2).level).toBe('cloudy')
  })
})

describe('密码哈希', () => {
  it('哈希可验证，错误密码不可', async () => {
    const hash = await hashPassword('correct-horse-battery')
    expect(await verifyPassword('correct-horse-battery', hash)).toBe(true)
    expect(await verifyPassword('wrong-password', hash)).toBe(false)
    expect(await verifyPassword('correct-horse-battery', 'garbage')).toBe(false)
  })
})

describe('规则引擎（降级）', () => {
  it('症状 → 进入分诊 → 三步后出摘要卡', () => {
    let st = ruleRespond(db, '我最近咳嗽得厉害', { phase: 'idle' })
    expect(st.state.phase).toBe('triage')
    st = ruleRespond(db, '3 天', st.state)
    st = ruleRespond(db, '没有吃药', st.state)
    const fin = ruleRespond(db, '以上都没有', st.state)
    expect(fin.cards.some((c) => c.type === 'visit_summary')).toBe(true)
  })
  it('蛇咬 → 急救卡 + 进入流程', () => {
    const st = ruleRespond(db, '我被蛇咬了', { phase: 'idle' })
    expect(st.cards[0]?.type).toBe('emergency')
    expect(st.state.phase).toBe('snake')
  })
  it('心情低落 → 晴雨表卡（一次 4 题）', () => {
    const st = ruleRespond(db, '最近心情不太好', { phase: 'idle' })
    const quiz = st.cards.find((c) => c.type === 'mood_quiz')
    expect(quiz && quiz.type === 'mood_quiz' && quiz.questions.length).toBe(4)
  })
})
