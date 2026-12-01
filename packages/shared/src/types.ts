// ============================================================
// 涅缇诺 · 共享类型（前后端共用）
// ============================================================

export type Slot = 'am' | 'pm'
export type BookingMode = 'internal' | 'external'
export type Gender = '女' | '男' | '保密'
export type ThemeMode = 'light' | 'dark' | 'system'

export interface Preferences {
  theme: ThemeMode
  elderly: boolean
}

export interface User {
  id: string
  name: string
  phone: string
  gender: Gender
  birthYear: string
  city: string
  preferences: Preferences
  createdAt: number
}

/** 就诊人：本人（id = 'self'）或家庭成员 */
export interface Patient {
  id: string
  name: string
  relation: string
  gender: Gender
  birthYear: string
  phone: string
}

export interface Member extends Patient {
  userId: string
  createdAt: number
}

// ---------- 医院目录 ----------
export interface Department {
  id: string
  name: string
  /** lucide 图标名 */
  icon: string
  note: string
}

export interface HospitalDepartment {
  deptId: string
  location: string
}

export interface Hospital {
  id: string
  name: string
  shortName: string
  city: string
  district: string
  level: string
  type: string
  address: string
  hotline: string
  distanceKm: number
  booking: BookingMode
  tags: string[]
  openHours: string
  holidayRule: string
  departments: HospitalDepartment[]
  announcementCount: number
}

export interface Announcement {
  id: string
  hospitalId: string
  hospitalName: string
  title: string
  tag: string
  date: string
  content: string
}

export interface Holiday {
  id: string
  name: string
  from: string
  to: string
  /** 人可读的日期区间 */
  period: string
}

export type ScheduleMode = Slot | 'all'

export interface Doctor {
  id: string
  hospitalId: string
  hospitalName: string
  hospitalShortName: string
  deptId: string
  deptName: string
  name: string
  title: string
  specialty: string
  intro: string
  fee: number
  rating: number
  reviewCount: number
  /** 0=周日 … 6=周六 */
  schedule: Record<number, ScheduleMode>
}

export interface DoctorAvailability extends Doctor {
  available: boolean
  remaining: number
  /** 不可约原因（停诊 / 节假日 / 约满） */
  reason?: string
  /** 近若干天的可约窗口 */
  window?: DayAvailability[]
}

export interface DayAvailability {
  date: string
  weekday: string
  weekdayIndex: number
  label: string
  isToday: boolean
  isHoliday: boolean
  holidayName?: string
  am: boolean
  pm: boolean
  remainingAm: number
  remainingPm: number
  /** 不可约原因（停诊 / 节假日 / 约满 / 超窗口） */
  reason?: string
}

// ---------- 挂号 ----------
export type AppointmentStatus = 'booked' | 'cancelled'

export interface Appointment {
  id: string
  hospitalId: string
  hospitalName: string
  deptId: string
  deptName: string
  doctorId: string
  doctorName: string
  doctorTitle: string
  date: string
  weekday: string
  slot: Slot
  slotLabel: string
  location: string
  patient: Patient
  fee: number
  queueNo: number
  estimatedTime: string
  status: AppointmentStatus
  createdAt: number
}

// ---------- 病历本 / 健康 ----------
export type RecordSource = 'ai' | 'user' | 'hospital'
export type RecordType = '门诊记录' | '检查报告' | '住院记录' | '用药记录' | '其他'

export interface MedicalRecord {
  id: string
  source: RecordSource
  type: RecordType
  title: string
  hospital: string
  dept: string
  summary: string
  date: string
  attachments: string[]
  createdAt: number
}

export interface HealthPoint {
  id: string
  date: string
  weight: number | null
  systolic: number | null
  diastolic: number | null
  heartRate: number | null
}

// ---------- 心情晴雨表 ----------
export interface MoodQuestion {
  id: string
  text: string
  options: { label: string; score: number }[]
}

export interface MoodAnswer {
  questionId: string
  score: number
}

export type MoodLevel = 'sunny' | 'cloudy' | 'rainy'

export interface MoodResult {
  id: string
  score: number
  level: MoodLevel
  answers: MoodAnswer[]
  createdAt: number
}

// ---------- 对话 ----------
export interface Conversation {
  id: string
  title: string
  createdAt: number
  updatedAt: number
  messageCount: number
}

export interface UploadRef {
  id: string
  url: string
  mime: string
  name: string
}

export interface ToolTrace {
  id: string
  tool: string
  label: string
  status: 'running' | 'done' | 'error'
}

// ---------- 就诊摘要 ----------
export type TriageLevel = 'red' | 'yellow' | 'green'

export interface VisitSummary {
  title: string
  symptoms: string
  duration: string
  meds: string
  accompanying: string
  level: { key: TriageLevel; label: string; advice: string }
  dept: { id: string; name: string }
  notesForDoctor: string[]
  createdAt: string
}

// ---------- Agent 卡片 ----------
export interface EmergencyResource {
  name: string
  phone: string
  note: string
  tag: string
}

export type AgentCard =
  | { type: 'hospitals'; items: Hospital[]; note?: string }
  | { type: 'doctors'; items: DoctorAvailability[]; note?: string }
  | { type: 'announcements'; items: Announcement[]; note?: string }
  | { type: 'holiday'; holidays: Holiday[]; rule?: string; hospitalName?: string }
  | { type: 'visit_summary'; data: VisitSummary }
  | {
      type: 'emergency'
      topic: string
      title: string
      urgency: 'critical' | 'urgent'
      hotline: string
      steps: string[]
      donts: string[]
      resources?: EmergencyResource[]
    }
  | { type: 'links'; items: { label: string; to: string; hint?: string }[] }
  | { type: 'mood_quiz'; questions: MoodQuestion[] }
  | { type: 'mood_result'; data: MoodResult }
  | { type: 'appointments'; items: Appointment[] }
  | { type: 'records'; items: MedicalRecord[] }
  | { type: 'health_trends'; points: HealthPoint[]; summary: string }
  | { type: 'members'; items: Member[] }
  | { type: 'login_prompt'; reason: string }

// ---------- 提案（写操作需用户确认） ----------
export type ProposalTool =
  | 'propose_appointment'
  | 'propose_cancel_appointment'
  | 'propose_save_record'
  | 'propose_record_health'

export type ProposalStatus = 'pending' | 'confirmed' | 'dismissed' | 'expired'

export interface Proposal {
  id: string
  tool: ProposalTool
  title: string
  summary: string
  details: { label: string; value: string }[]
  status: ProposalStatus
  createdAt: number
  expiresAt: number
  /** 确认后的结果卡片 */
  result?: AgentCard
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  cards: AgentCard[]
  traces?: ToolTrace[]
  images?: UploadRef[]
  proposals?: Proposal[]
  /** 快捷回复建议（仅最后一条助手消息展示） */
  suggestions?: string[]
  error?: string
  planner?: 'llm' | 'rules'
  createdAt: number
}

// ---------- 科普 ----------
export interface Article {
  id: string
  tag: string
  title: string
  date: string
  summary: string
}
