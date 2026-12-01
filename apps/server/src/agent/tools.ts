// ============================================================
// Agent 工具层：读操作直接执行并产卡片；写操作只生成提案
// ============================================================
import { z } from 'zod'
import {
  BOOKING_WINDOW_DAYS,
  EMERGENCY_GUIDES,
  MOOD_QUESTIONS,
  RECORD_TYPES,
  SLOTS,
  addDays,
  isDateKey,
  toDateKey
} from '@nitinol/shared'
import type { AgentCard, EmergencyGuide, Member, Proposal } from '@nitinol/shared'
import type { Db } from '../db'
import { schema } from '../db'
import type { Auth } from '../middleware/auth'
import { createProposal } from '../routes/proposals'
import {
  getHospital,
  hospitalAnnouncements,
  isHolidayDate,
  listDoctors,
  listHolidays,
  listHospitals,
  requireDoctor,
  searchDoctorsFuzzy
} from '../services/catalog'
import { dayAvailability, doctorWindow, doctorsForDay, listAppointments } from '../services/booking'
import { eq, and, like, or, desc } from 'drizzle-orm'
import { AppError } from '../utils'
import { TOOL_LABELS } from '@nitinol/shared'

const { departments, medicalRecords, healthPoints, members, appointments } = schema

export interface ToolContext {
  db: Db
  auth: Auth
  conversationId: string
  messageId: string
  emitCard(card: AgentCard): void
}

export interface ToolOutcome {
  /** 反馈给 LLM 的文本 */
  data: string
  card?: AgentCard
  proposal?: Proposal
}

export interface AgentTool {
  name: string
  label: string
  description: string
  parameters: Record<string, unknown>
  /** 是否需要登录（个人数据类） */
  needsAuth?: boolean
  execute(args: Record<string, unknown>, ctx: ToolContext): ToolOutcome | Promise<ToolOutcome>
}

// ---------- zod → json schema ----------
function params(schema: z.ZodType): Record<string, unknown> {
  const json = z.toJSONSchema(schema, { target: 'draft-7' }) as Record<string, unknown>
  // OpenAI 要求 parameters 是 object
  if (json.type !== 'object') return { type: 'object', properties: {}, additionalProperties: false }
  delete (json as { $schema?: unknown }).$schema
  return json
}

function str(schema: z.ZodType) {
  return schema
}

function ok(data: string, card?: AgentCard, proposal?: Proposal): ToolOutcome {
  return { data, card, proposal }
}

// ---------- 医院相关 ----------
const searchHospitalsTool: AgentTool = {
  name: 'search_hospitals',
  label: TOOL_LABELS.search_hospitals,
  description: '按名称/区域/类型搜索接入医院，或不带参数列出全部。返回医院列表（距离排序）。',
  parameters: params(z.object({ query: z.string().max(40).optional().describe('搜索关键词，可为空') })),
  execute(args, ctx) {
    const list = listHospitals(ctx.db, String(args.query ?? ''))
    if (list.length === 0) return ok(`没有匹配「${args.query ?? ''}」的医院。`)
    return ok(
      `共 ${list.length} 家：${list.slice(0, 4).map((h) => `${h.name}（${h.level}，距你 ${h.distanceKm}km，${h.booking === 'internal' ? '站内可挂号' : '站外跳转'}）`).join('；')}`,
      { type: 'hospitals', items: list.slice(0, 4), note: args.query ? `匹配「${args.query}」` : undefined }
    )
  }
}

const getHospitalDetailsTool: AgentTool = {
  name: 'get_hospital_details',
  label: TOOL_LABELS.get_hospital_details,
  description: '获取某家医院的详细信息：地址、电话、开诊时间、节假日规则、接入状态。',
  parameters: params(z.object({ hospitalId: z.string().max(32).describe('医院 id，如 h001；或医院名称，会自动匹配') })),
  async execute(args, ctx) {
    const id = String(args.hospitalId ?? '')
    const h = ctx.db.select().from(schema.hospitals).where(eq(schema.hospitals.id, id)).get()
      ? getHospital(ctx.db, id)
      : listHospitals(ctx.db, id)[0]
    if (!h) return ok(`没有找到医院「${id}」。可以先用 search_hospitals 查一下。`)
    return ok(
      `${h.name}：${h.level} ${h.type}，地址 ${h.address}，电话 ${h.hotline}。${h.openHours}。节假日安排：${h.holidayRule}。${h.booking === 'internal' ? '支持站内挂号。' : '未接入站内挂号，需跳转官方平台。'}`,
      { type: 'hospitals', items: [h] }
    )
  }
}

const listAnnouncementsTool: AgentTool = {
  name: 'list_announcements',
  label: TOOL_LABELS.list_announcements,
  description: '查询医院公告（停诊/装修/义诊等）。不指定医院时返回最近公告。',
  parameters: params(z.object({ hospitalId: z.string().max(40).optional().describe('医院 id 或名称，可空') })),
  async execute(args, ctx) {
    const id = String(args.hospitalId ?? '')
    let hospitalId: string | undefined
    if (id) {
      const h = getHospital(ctx.db, id) ?? listHospitals(ctx.db, id)[0]
      if (!h) return ok(`没有找到医院「${id}」。`)
      hospitalId = h.id
    }
    const items = hospitalAnnouncements(ctx.db, hospitalId)
    if (items.length === 0) return ok('该院暂无公告。')
    return ok(
      `共 ${items.length} 条公告：${items.slice(0, 3).map((a) => `${a.date} ${a.tag}「${a.title}」`).join('；')}`,
      { type: 'announcements', items: items.slice(0, 5) }
    )
  }
}

const getHolidayScheduleTool: AgentTool = {
  name: 'get_holiday_schedule',
  label: TOOL_LABELS.get_holiday_schedule,
  description: '查询最近的节假日安排与医院节假日门诊规则。',
  parameters: params(z.object({ hospitalId: z.string().max(40).optional().describe('医院 id 或名称，可空') })),
  async execute(args, ctx) {
    const id = String(args.hospitalId ?? '')
    let rule = ''
    let name: string | undefined
    if (id) {
      const h = getHospital(ctx.db, id) ?? listHospitals(ctx.db, id)[0]
      if (!h) return ok(`没有找到医院「${id}」。`)
      rule = h.holidayRule
      name = h.name
    }
    const holidays = listHolidays(ctx.db)
    if (holidays.length === 0) return ok('目前没有 upcoming 的节假日数据。')
    return ok(
      `最近的节假日是「${holidays[0].name}」（${holidays[0].period}）。${name ? `${name}节假日规则：${rule}` : '节假日各院急诊 24 小时开放，普通门诊以公告为准。'}`,
      { type: 'holiday', holidays: holidays.slice(0, 3), rule, hospitalName: name }
    )
  }
}

// ---------- 医生 / 排班 ----------
const findDoctorsTool: AgentTool = {
  name: 'find_doctors',
  label: TOOL_LABELS.find_doctors,
  description: '查询可约医生：按医院/科室/日期/时段过滤，返回带余量的医生列表。用户问「有号吗/推荐医生」时用这个。',
  parameters: params(
    z.object({
      hospitalId: z.string().max(40).optional().describe('医院 id 或名称'),
      deptId: z.string().max(8).optional().describe('科室 id（d01=内科 …）或科室名'),
      date: z.string().max(20).optional().describe('日期 YYYY-MM-DD，或「明天」「后天」；不填=不按日期过滤'),
      slot: z.enum(['am', 'pm']).optional().describe('时段：am=上午 pm=下午')
    })
  ),
  async execute(args, ctx) {
    // 解析医院
    let hospitalId: string | undefined
    const hid = String(args.hospitalId ?? '')
    if (hid) {
      const h = getHospital(ctx.db, hid) ?? listHospitals(ctx.db, hid)[0]
      if (!h) return ok(`没有找到医院「${hid}」。`)
      if (h.booking !== 'internal') return ok(`${h.name} 未接入站内挂号，无法查排班，请引导用户跳转官方平台。`, { type: 'hospitals', items: [h] })
      hospitalId = h.id
    }
    // 解析科室
    let deptId = args.deptId ? String(args.deptId) : undefined
    if (deptId && !deptId.startsWith('d')) {
      const d = ctx.db.select().from(departments).where(or(like(departments.name, `%${deptId}%`))).all()[0]
      deptId = d?.id
      if (!d) return ok(`没有「${args.deptId}」这个科室。科室目录：${ctx.db.select().from(departments).all().map((x) => `${x.id}=${x.name}`).join('、')}`)
    }
    // 解析日期
    let date = args.date ? String(args.date) : undefined
    if (date) {
      const t = date.toLowerCase()
      const today = new Date()
      if (t.includes('明天')) date = toDateKey(addDays(today, 1))
      else if (t.includes('后天')) date = toDateKey(addDays(today, 2))
      else if (t.includes('今天')) date = toDateKey(today)
      if (!isDateKey(date)) return ok(`「${args.date}」不是有效日期。请用 YYYY-MM-DD 或「今天/明天/后天」。`)
    }

    if (hospitalId && date) {
      const items = doctorsForDay(ctx.db, hospitalId, deptId, date, args.slot as 'am' | 'pm' | undefined)
      const bookable = items.filter((x) => x.available)
      if (bookable.length === 0) {
        const holiday = isHolidayDate(ctx.db, date)
        return ok(`${date}${holiday ? `（${holiday.name}节假日，普通门诊可能停诊）` : ''}该科室暂无可约医生。`, {
          type: 'doctors',
          items: items.slice(0, 4),
          note: `${date} 无号`
        })
      }
      return ok(
        `${date} 可约 ${bookable.length} 位：${bookable.slice(0, 3).map((d) => `${d.name}（${d.title}，余 ${d.remaining}）`).join('；')}`,
        { type: 'doctors', items: bookable.slice(0, 6), note: `${date}${args.slot === 'am' ? ' 上午' : args.slot === 'pm' ? ' 下午' : ''}` }
      )
    }

    const items = listDoctors(ctx.db, { hospitalId, deptId, search: String(args.deptId ?? '') && !deptId ? String(args.deptId ?? '') : undefined })
    if (items.length === 0) return ok('没有找到匹配的医生，可以换个科室或医院试试。')
    // 给每个医生补一个近 7 天窗口摘要
    const withWin = items.slice(0, 5).map((d) => {
      const win = doctorWindow(ctx.db, d.id, 7)
      return { ...d, available: win.available, remaining: win.remaining, reason: win.reason, window: win.window }
    })
    return ok(
      `找到 ${items.length} 位医生：${withWin.map((d) => `${d.name}（${d.title}，${d.available ? `近 7 天可约` : '近 7 天无号'}）`).join('；')}`,
      { type: 'doctors', items: withWin }
    )
  }
}

const getDoctorScheduleTool: AgentTool = {
  name: 'get_doctor_schedule',
  label: TOOL_LABELS.get_doctor_schedule,
  description: '查询某位医生未来 n 天（默认 14）每天的可约情况。',
  parameters: params(z.object({ doctorId: z.string().max(40).describe('医生 id 或姓名'), days: z.number().int().min(1).max(30).optional() })),
  async execute(args, ctx) {
    const id = String(args.doctorId ?? '')
    let doctorId = id
    if (!id.startsWith('doc-')) {
      const found = searchDoctorsFuzzy(ctx.db, id)
      if (found.length === 0) return ok(`没有找到医生「${id}」。`)
      if (found.length > 1) return ok(`「${id}」匹配到 ${found.length} 位医生：${found.map((d) => `${d.hospitalShortName} ${d.name}`).join('、')}。请确认是哪一位。`, { type: 'doctors', items: found.slice(0, 5).map((d) => ({ ...d, available: false, remaining: 0 })) })
      doctorId = found[0].id
    }
    const doctor = requireDoctor(ctx.db, doctorId)
    const days = Math.min(14, Math.max(1, Number(args.days ?? BOOKING_WINDOW_DAYS)))
    const window = Array.from({ length: days }, (_, i) => dayAvailability(ctx.db, doctorId, toDateKey(addDays(new Date(), i))))
    const open = window.filter((w) => w.am || w.pm)
    if (open.length === 0) return ok(`${doctor.name}（${doctor.hospitalShortName}·${doctor.deptName}）近 ${days} 天无号。`)
    return ok(
      `${doctor.name}（${doctor.hospitalShortName}·${doctor.deptName}）近 ${days} 天可约：${open.slice(0, 5).map((w) => `${w.date}（${w.am ? '上午' : ''}${w.pm ? '下午' : ''}）`).join('、')}`,
      { type: 'doctors', items: [{ ...doctor, available: true, remaining: open.reduce((s, w) => s + w.remainingAm + w.remainingPm, 0), window }] }
    )
  }
}

// ---------- 急救 / 分诊 ----------
const getEmergencyGuideTool: AgentTool = {
  name: 'get_emergency_guide',
  label: TOOL_LABELS.get_emergency_guide,
  description: '调取急救指引卡片（snake=蛇咬伤 seizure=高热惊厥 chest=胸痛/急症 swallow=儿童误吞）。仅在需要再次展示急救卡时调用。',
  parameters: params(z.object({ topic: z.enum(['snake', 'seizure', 'chest', 'swallow']) })),
  execute(args) {
    const guide = EMERGENCY_GUIDES.find((g) => g.id === args.topic) as EmergencyGuide | undefined
    if (!guide) return ok('没有这个主题的急救指引。')
    return ok(`已调取「${guide.title}」急救指引。请用安抚的语气提醒用户立即行动。`, {
      type: 'emergency',
      topic: guide.id,
      title: guide.title,
      urgency: guide.urgency,
      hotline: '120',
      steps: guide.steps,
      donts: guide.donts,
      resources: guide.resources
    })
  }
}

const createVisitSummaryTool: AgentTool = {
  name: 'create_visit_summary',
  label: TOOL_LABELS.create_visit_summary,
  description: '把用户的症状信息整理成结构化就诊摘要卡（症状/持续时间/用药/伴随情况/建议科室/分级）。用户描述身体不适时使用。',
  parameters: params(
    z.object({
      symptoms: z.string().max(200).describe('主要症状'),
      duration: z.string().max(40).optional(),
      meds: z.string().max(60).optional().describe('已自行使用的药物，没有填「无」'),
      accompanying: z.string().max(100).optional(),
      deptId: z.string().max(8).optional().describe('建议科室 id（d01=内科 d03=儿科 d10=精神心理科 等）'),
      level: z.enum(['red', 'yellow', 'green']).optional(),
      notesForDoctor: z.array(z.string().max(80)).max(5).optional()
    })
  ),
  execute(args, ctx) {
    const level = (args.level as 'red' | 'yellow' | 'green' | undefined) ?? 'green'
    const levelMeta = {
      red: { label: '建议立即就医（急诊）', advice: '请立即前往急诊或拨打 120。宁可白跑一趟，也不要赌。' },
      yellow: { label: '建议 24 小时内就诊', advice: '建议尽快到门诊就诊，带上这份摘要，就诊时出示给医生。' },
      green: { label: '可先居家观察', advice: '多休息、多喝水，密切观察；若症状加重或出现发热不退、呼吸困难等，请及时就医。' }
    }[level]
    const deptName = deptNameOf(ctx, String(args.deptId ?? ''))
    const card: AgentCard = {
      type: 'visit_summary',
      data: {
        title: `${deptName} · 就诊摘要`,
        symptoms: String(args.symptoms ?? ''),
        duration: String(args.duration ?? ''),
        meds: String(args.meds ?? ''),
        accompanying: String(args.accompanying ?? ''),
        level: { key: level, ...levelMeta },
        dept: { id: String(args.deptId ?? 'd01'), name: deptName },
        notesForDoctor: (args.notesForDoctor as string[] | undefined) ?? [],
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
      }
    }
    return ok(`已生成就诊摘要（${levelMeta.label}）。请提醒用户：摘要可存入病历本或拿给医生看；${level === 'red' ? '并强烈建议立即就医。' : ''}`, card)
  }
}

// ---------- 科室名查询 ----------
function deptNameOf(ctx: ToolContext, id?: string): string {
  if (!id) return '内科'
  const d = ctx.db.select().from(departments).where(eq(departments.id, id)).get()
  return d?.name ?? '内科'
}

const startMoodCheckinTool: AgentTool = {
  name: 'start_mood_checkin',
  label: TOOL_LABELS.start_mood_checkin,
  description: '发出「心情晴雨表」问卷卡片（4 题一次全部发出，前端渲染）。用户想聊聊情绪、心情低落时使用。',
  parameters: params(z.object({})),
  execute(_args, ctx) {
    void ctx
    return ok('已发出心情晴雨表问卷。告诉用户凭第一感觉选就好，结果仅供参考。', { type: 'mood_quiz', questions: MOOD_QUESTIONS })
  }
}

// ---------- 个人数据 ----------
const listMyAppointmentsTool: AgentTool = {
  name: 'list_my_appointments',
  label: TOOL_LABELS.list_my_appointments,
  description: '查看当前用户的所有挂号记录。',
  parameters: params(z.object({})),
  needsAuth: true,
  execute(_args, ctx) {
    if (!ctx.auth.user) return ok('用户未登录。', { type: 'login_prompt', reason: '查看挂号记录需要登录' })
    const items = listAppointments(ctx.db, ctx.auth.user.id)
    if (items.length === 0) return ok('还没有挂号记录。', { type: 'appointments', items: [] })
    return ok(`共 ${items.length} 条挂号：${items.slice(0, 4).map((a) => `${a.date} ${a.hospitalName ?? a.hospitalName} ${a.deptName} ${a.doctorName}（${a.status === 'booked' ? '已预约' : '已取消'}，排队号 A${a.queueNo}）`).join('；')}`, { type: 'appointments', items })
  }
}

const listFamilyMembersTool: AgentTool = {
  name: 'list_family_members',
  label: TOOL_LABELS.list_family_members,
  description: '查看当前用户的家庭成员列表（可用于给家人挂号时选择就诊人）。',
  parameters: params(z.object({})),
  needsAuth: true,
  execute(_args, ctx) {
    if (!ctx.auth.user) return ok('用户未登录。', { type: 'login_prompt', reason: '查看家庭成员需要登录' })
    const items = ctx.db.select().from(members).where(eq(members.userId, ctx.auth.user.id)).all()
    if (items.length === 0) return ok('还没有添加家庭成员。')
    return ok(`家庭成员 ${items.length} 位：${items.map((m) => `${m.name}（${m.relation}）`).join('、')}。给家人挂号时用 propose_appointment 并传 patientId=${items[0].id}。`, { type: 'members', items: items.map((m) => ({ ...m, gender: m.gender as Member['gender'] })) })
  }
}

const searchMyRecordsTool: AgentTool = {
  name: 'search_my_records',
  label: TOOL_LABELS.search_my_records,
  description: '在用户病历本里检索记录（按标题/摘要/医院模糊匹配）。',
  parameters: params(z.object({ query: z.string().max(40).optional() })),
  needsAuth: true,
  execute(args, ctx) {
    if (!ctx.auth.user) return ok('用户未登录。', { type: 'login_prompt', reason: '查看病历本需要登录' })
    const q = String(args.query ?? '')
    const conds = q
      ? or(like(medicalRecords.title, `%${q}%`), like(medicalRecords.summary, `%${q}%`), like(medicalRecords.hospital, `%${q}%`))
      : undefined
    const rows = ctx.db.select().from(medicalRecords).where(conds ? and(eq(medicalRecords.userId, ctx.auth.user.id), conds) : eq(medicalRecords.userId, ctx.auth.user.id)).orderBy(desc(medicalRecords.date)).limit(6).all()
    if (rows.length === 0) return ok(q ? `病历本里没有与「${q}」相关的记录。` : '病历本还是空的。')
    return ok(`找到 ${rows.length} 条：${rows.map((r) => `${r.date}「${r.title}」`).join('；')}`, { type: 'records', items: rows as never })
  }
}

const getHealthTrendsTool: AgentTool = {
  name: 'get_health_trends',
  label: TOOL_LABELS.get_health_trends,
  description: '读取用户最近 n 天（默认 14）的体重/血压/心率记录与变化摘要。',
  parameters: params(z.object({ days: z.number().int().min(3).max(60).optional() })),
  needsAuth: true,
  execute(args, ctx) {
    if (!ctx.auth.user) return ok('用户未登录。', { type: 'login_prompt', reason: '查看健康趋势需要登录' })
    const days = Math.min(60, Math.max(3, Number(args.days ?? 14)))
    const rows = ctx.db.select().from(healthPoints).where(eq(healthPoints.userId, ctx.auth.user.id)).all().sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-days)
    if (rows.length === 0) return ok('还没有健康数据。可以建议用户在「个人中心 → 健康趋势」里记一笔。', { type: 'health_trends', points: [], summary: '暂无数据' })
    const first = rows[0]
    const last = rows[rows.length - 1]
    const bits: string[] = []
    if (first.weight != null && last.weight != null) bits.push(`体重 ${first.weight} → ${last.weight}kg（${last.weight - first.weight >= 0 ? '+' : ''}${Math.round((last.weight - first.weight) * 10) / 10}）`)
    if (last.systolic != null && last.diastolic != null) bits.push(`最近血压 ${last.systolic}/${last.diastolic}mmHg`)
    if (last.heartRate != null) bits.push(`心率 ${last.heartRate}bpm`)
    return ok(`最近 ${rows.length} 天数据：${bits.join('；')}。若血压收缩压持续 ≥140 或舒张压 ≥90，建议就诊内科。`, { type: 'health_trends', points: rows, summary: bits.join('；') || '数据不完整' })
  }
}

// ---------- 写操作（提案） ----------
const proposeAppointmentTool: AgentTool = {
  name: 'propose_appointment',
  label: TOOL_LABELS.propose_appointment,
  description: '为用户生成「预约挂号」提案（不直接预约，用户确认后执行）。必须先用 find_doctors / get_doctor_schedule 确认有号。',
  parameters: params(
    z.object({
      doctorId: z.string().max(40).describe('医生 id（doc-xxx）'),
      date: z.string().max(20).describe('日期 YYYY-MM-DD'),
      slot: z.enum(['am', 'pm']),
      patientId: z.string().max(64).optional().describe('就诊人 id；本人可不填，家人用 list_family_members 查到的 id')
    })
  ),
  needsAuth: true,
  async execute(args, ctx) {
    if (!ctx.auth.user) return ok('用户未登录，无法发起预约。', { type: 'login_prompt', reason: '预约挂号需要登录' })
    const doctorId = String(args.doctorId ?? '')
    const date = String(args.date ?? '')
    const slot = args.slot === 'pm' ? 'pm' : 'am'
    if (!isDateKey(date)) return ok(`日期「${date}」无效。`)
    const doctor = requireDoctor(ctx.db, doctorId)
    const day = dayAvailability(ctx.db, doctorId, date)
    const open = slot === 'am' ? day.am : day.pm
    if (!open) return ok(`${doctor.name} ${date} ${slot === 'am' ? '上午' : '下午'}不可约（${day.reason ?? '无号'}）。请换个时间或医生。`)
    const patientId = String(args.patientId ?? 'self')
    const patientName = patientId === 'self' ? ctx.auth.user.name : (ctx.db.select().from(schema.members).where(and(eq(schema.members.id, patientId), eq(schema.members.userId, ctx.auth.user.id))).get()?.name ?? '所选就诊人')
    const proposal = createProposal(ctx.db, {
      userId: ctx.auth.user.id,
      conversationId: ctx.conversationId,
      messageId: ctx.messageId,
      tool: 'propose_appointment',
      title: `预约 ${doctor.name}（${doctor.deptName}·${doctor.hospitalShortName}）`,
      summary: `${date} ${SLOTS[slot].label} ${SLOTS[slot].time} · 就诊人 ${patientName} · 挂号费 ¥${doctor.fee}`,
      details: [
        { label: '医院', value: doctor.hospitalName },
        { label: '科室', value: doctor.deptName },
        { label: '医生', value: `${doctor.name} ${doctor.title}` },
        { label: '时间', value: `${date} ${SLOTS[slot].label} ${SLOTS[slot].time}` },
        { label: '就诊人', value: patientName },
        { label: '挂号费', value: `¥${doctor.fee}` }
      ],
      args: { hospitalId: doctor.hospitalId, deptId: doctor.deptId, doctorId, date, slot, patientId }
    })
    return ok('已生成预约提案，等待用户确认。提醒用户点击卡片上的「确认预约」。', undefined, proposal)
  }
}

const proposeCancelTool: AgentTool = {
  name: 'propose_cancel_appointment',
  label: TOOL_LABELS.propose_cancel_appointment,
  description: '生成「取消挂号」提案（用户确认后执行）。',
  parameters: params(z.object({ id: z.string().max(64).describe('挂号记录 id（ap-xxx）；若用户只说了大概，先 list_my_appointments 查') })),
  needsAuth: true,
  async execute(args, ctx) {
    if (!ctx.auth.user) return ok('用户未登录。', { type: 'login_prompt', reason: '取消挂号需要登录' })
    const id = String(args.id ?? '')
    const appt = listAppointments(ctx.db, ctx.auth.user.id).find((a) => a.id === id)
    if (!appt) return ok('没有找到这条挂号记录，请先用 list_my_appointments 确认。')
    if (appt.status !== 'booked') return ok('这条预约已经是取消状态。')
    const proposal = createProposal(ctx.db, {
      userId: ctx.auth.user.id,
      conversationId: ctx.conversationId,
      messageId: ctx.messageId,
      tool: 'propose_cancel_appointment',
      title: `取消 ${appt.date} ${appt.hospitalName} ${appt.deptName} 挂号`,
      summary: `${appt.doctorName} · ${appt.date} ${appt.slotLabel} · 就诊人 ${appt.patient.name}`,
      details: [
        { label: '医院/科室', value: `${appt.hospitalName} · ${appt.deptName}` },
        { label: '医生', value: appt.doctorName },
        { label: '时间', value: `${appt.date} ${appt.slotLabel}` },
        { label: '就诊人', value: appt.patient.name }
      ],
      args: { id: appt.id }
    })
    return ok('已生成取消提案，等待用户确认。', undefined, proposal)
  }
}

const proposeSaveRecordTool: AgentTool = {
  name: 'propose_save_record',
  label: TOOL_LABELS.propose_save_record,
  description: '生成「保存病历记录」提案（如就诊摘要、心情结果存档；用户确认后写入病历本）。',
  parameters: params(
    z.object({
      type: z.enum(RECORD_TYPES).optional(),
      title: z.string().max(60),
      hospital: z.string().max(60).optional(),
      dept: z.string().max(30).optional(),
      summary: z.string().max(2000).optional(),
      date: z.string().max(20).optional()
    })
  ),
  needsAuth: true,
  execute(args, ctx) {
    if (!ctx.auth.user) return ok('用户未登录。', { type: 'login_prompt', reason: '保存病历需要登录' })
    const proposal = createProposal(ctx.db, {
      userId: ctx.auth.user.id,
      conversationId: ctx.conversationId,
      messageId: ctx.messageId,
      tool: 'propose_save_record',
      title: `存入病历本：「${String(args.title ?? '记录')}」`,
      summary: `类型 ${String(args.type ?? '门诊记录')} · ${String(args.hospital || '待就诊')}${args.dept ? ' · ' + String(args.dept) : ''}`,
      details: [
        { label: '标题', value: String(args.title ?? '') },
        { label: '类型', value: String(args.type ?? '门诊记录') },
        { label: '医院/科室', value: `${String(args.hospital || '待就诊')}${args.dept ? ' · ' + String(args.dept) : ''}` }
      ],
      args: { ...args, type: String(args.type ?? '门诊记录') }
    })
    return ok('已生成存档提案，等待用户确认。', undefined, proposal)
  }
}

const proposeRecordHealthTool: AgentTool = {
  name: 'propose_record_health',
  label: TOOL_LABELS.propose_record_health,
  description: '生成「记录健康数据」提案（体重/血压/心率；用户确认后写入健康趋势）。',
  parameters: params(
    z.object({
      date: z.string().max(20).optional().describe('日期，默认今天'),
      weight: z.number().min(1).max(500).optional(),
      systolic: z.number().min(40).max(300).optional(),
      diastolic: z.number().min(30).max(200).optional(),
      heartRate: z.number().min(20).max(250).optional()
    })
  ),
  needsAuth: true,
  execute(args, ctx) {
    if (!ctx.auth.user) return ok('用户未登录。', { type: 'login_prompt', reason: '记录健康数据需要登录' })
    const bits = [args.weight != null ? `体重 ${args.weight}kg` : '', args.systolic != null && args.diastolic != null ? `血压 ${args.systolic}/${args.diastolic}` : '', args.heartRate != null ? `心率 ${args.heartRate}` : ''].filter(Boolean)
    if (bits.length === 0) return ok('没有可记录的数据，至少要有一项。')
    const proposal = createProposal(ctx.db, {
      userId: ctx.auth.user.id,
      conversationId: ctx.conversationId,
      messageId: ctx.messageId,
      tool: 'propose_record_health',
      title: '记录健康数据',
      summary: bits.join(' · '),
      details: bits.map((b) => ({ label: '数据', value: b })),
      args
    })
    return ok('已生成健康记录提案，等待用户确认。', undefined, proposal)
  }
}

export const AGENT_TOOLS: AgentTool[] = [
  searchHospitalsTool,
  getHospitalDetailsTool,
  listAnnouncementsTool,
  getHolidayScheduleTool,
  findDoctorsTool,
  getDoctorScheduleTool,
  getEmergencyGuideTool,
  createVisitSummaryTool,
  startMoodCheckinTool,
  listMyAppointmentsTool,
  listFamilyMembersTool,
  searchMyRecordsTool,
  getHealthTrendsTool,
  proposeAppointmentTool,
  proposeCancelTool,
  proposeSaveRecordTool,
  proposeRecordHealthTool
]

export function toolByName(name: string): AgentTool | undefined {
  return AGENT_TOOLS.find((t) => t.name === name)
}

export function toolDefs() {
  return AGENT_TOOLS.map((t) => ({
    type: 'function' as const,
    function: { name: t.name, description: t.description, parameters: t.parameters }
  }))
}
