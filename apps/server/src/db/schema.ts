// ============================================================
// 涅缇诺 · 数据库 schema（Drizzle / SQLite）
// ============================================================
import { index, integer, real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'
import type { AgentCard, Preferences, Proposal, ToolTrace, UploadRef } from '@nitinol/shared'

// ---------- 账号 ----------
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  phone: text('phone').notNull().unique(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  gender: text('gender').notNull().default('保密'),
  birthYear: text('birth_year').notNull().default(''),
  city: text('city').notNull().default('滨江市'),
  preferences: text('preferences', { mode: 'json' }).$type<Preferences>().notNull().default({ theme: 'system', elderly: false }),
  createdAt: integer('created_at').notNull()
})

/** 会话：主键即 token 的 SHA-256，明文 token 只存在于 Cookie */
export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  createdAt: integer('created_at').notNull(),
  expiresAt: integer('expires_at').notNull(),
  lastSeenAt: integer('last_seen_at').notNull(),
  userAgent: text('user_agent').notNull().default('')
})

// ---------- 医院目录 ----------
export const departments = sqliteTable('departments', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  icon: text('icon').notNull(),
  note: text('note').notNull(),
  sortOrder: integer('sort_order').notNull().default(0)
})

export const hospitals = sqliteTable('hospitals', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  shortName: text('short_name').notNull(),
  city: text('city').notNull(),
  district: text('district').notNull(),
  level: text('level').notNull(),
  type: text('type').notNull(),
  address: text('address').notNull(),
  hotline: text('hotline').notNull(),
  distanceKm: real('distance_km').notNull(),
  booking: text('booking').notNull().default('internal'),
  tags: text('tags', { mode: 'json' }).$type<string[]>().notNull().default([]),
  openHours: text('open_hours').notNull(),
  holidayRule: text('holiday_rule').notNull()
})

export const hospitalDepartments = sqliteTable(
  'hospital_departments',
  {
    hospitalId: text('hospital_id')
      .notNull()
      .references(() => hospitals.id, { onDelete: 'cascade' }),
    deptId: text('dept_id')
      .notNull()
      .references(() => departments.id),
    location: text('location').notNull()
  },
  (t) => [index('hd_hospital_idx').on(t.hospitalId)]
)

export const doctors = sqliteTable(
  'doctors',
  {
    id: text('id').primaryKey(),
    hospitalId: text('hospital_id')
      .notNull()
      .references(() => hospitals.id, { onDelete: 'cascade' }),
    deptId: text('dept_id')
      .notNull()
      .references(() => departments.id),
    name: text('name').notNull(),
    title: text('title').notNull(),
    specialty: text('specialty').notNull(),
    intro: text('intro').notNull(),
    fee: integer('fee').notNull(),
    rating: real('rating').notNull(),
    reviewCount: integer('review_count').notNull()
  },
  (t) => [index('doctors_hospital_dept_idx').on(t.hospitalId, t.deptId)]
)

/** 医生周排班：weekday 0=周日 … 6=周六 */
export const doctorSchedules = sqliteTable(
  'doctor_schedules',
  {
    doctorId: text('doctor_id')
      .notNull()
      .references(() => doctors.id, { onDelete: 'cascade' }),
    weekday: integer('weekday').notNull(),
    mode: text('mode').notNull(),
    capacityAm: integer('capacity_am').notNull(),
    capacityPm: integer('capacity_pm').notNull()
  },
  (t) => [uniqueIndex('doctor_weekday_uq').on(t.doctorId, t.weekday)]
)

/** 特殊日期安排：停诊 */
export const scheduleExceptions = sqliteTable(
  'schedule_exceptions',
  {
    id: text('id').primaryKey(),
    doctorId: text('doctor_id')
      .notNull()
      .references(() => doctors.id, { onDelete: 'cascade' }),
    date: text('date').notNull(),
    reason: text('reason').notNull().default('停诊')
  },
  (t) => [index('exceptions_date_idx').on(t.doctorId, t.date)]
)

export const holidays = sqliteTable('holidays', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  from: text('from').notNull(),
  to: text('to').notNull()
})

export const announcements = sqliteTable(
  'announcements',
  {
    id: text('id').primaryKey(),
    hospitalId: text('hospital_id')
      .notNull()
      .references(() => hospitals.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    tag: text('tag').notNull(),
    date: text('date').notNull(),
    content: text('content').notNull()
  },
  (t) => [index('announcements_hospital_idx').on(t.hospitalId)]
)

// ---------- 家庭成员 / 挂号 ----------
export const members = sqliteTable(
  'members',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    relation: text('relation').notNull(),
    gender: text('gender').notNull().default('保密'),
    birthYear: text('birth_year').notNull().default(''),
    phone: text('phone').notNull().default(''),
    createdAt: integer('created_at').notNull()
  },
  (t) => [index('members_user_idx').on(t.userId)]
)

export const appointments = sqliteTable(
  'appointments',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    hospitalId: text('hospital_id').notNull(),
    deptId: text('dept_id').notNull(),
    doctorId: text('doctor_id').notNull(),
    date: text('date').notNull(),
    slot: text('slot').notNull(),
    patientId: text('patient_id').notNull(),
    patientName: text('patient_name').notNull(),
    patientRelation: text('patient_relation').notNull(),
    fee: integer('fee').notNull(),
    queueNo: integer('queue_no').notNull(),
    estimatedTime: text('estimated_time').notNull(),
    status: text('status').notNull().default('booked'),
    createdAt: integer('created_at').notNull()
  },
  (t) => [
    index('appts_user_idx').on(t.userId),
    index('appts_slot_idx').on(t.doctorId, t.date, t.slot)
  ]
)

// ---------- 病历本 / 健康 ----------
export const medicalRecords = sqliteTable(
  'medical_records',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    source: text('source').notNull(),
    type: text('type').notNull(),
    title: text('title').notNull(),
    hospital: text('hospital').notNull().default(''),
    dept: text('dept').notNull().default(''),
    summary: text('summary').notNull().default(''),
    date: text('date').notNull(),
    attachments: text('attachments', { mode: 'json' }).$type<string[]>().notNull().default([]),
    createdAt: integer('created_at').notNull()
  },
  (t) => [index('records_user_idx').on(t.userId)]
)

export const healthPoints = sqliteTable(
  'health_points',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    date: text('date').notNull(),
    weight: real('weight'),
    systolic: integer('systolic'),
    diastolic: integer('diastolic'),
    heartRate: integer('heart_rate')
  },
  (t) => [uniqueIndex('health_user_date_uq').on(t.userId, t.date)]
)

export const moodResults = sqliteTable(
  'mood_results',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    score: integer('score').notNull(),
    level: text('level').notNull(),
    answers: text('answers', { mode: 'json' }).$type<{ questionId: string; score: number }[]>().notNull(),
    createdAt: integer('created_at').notNull()
  },
  (t) => [index('mood_user_idx').on(t.userId)]
)

// ---------- 对话 ----------
/** ownerKey：`user:<id>` 或 `guest:<id>` */
export const conversations = sqliteTable(
  'conversations',
  {
    id: text('id').primaryKey(),
    ownerKey: text('owner_key').notNull(),
    title: text('title').notNull().default(''),
    /** 规则引擎的多轮状态 */
    state: text('state', { mode: 'json' }).$type<Record<string, unknown>>().notNull().default({}),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull()
  },
  (t) => [index('conversations_owner_idx').on(t.ownerKey)]
)

export const messages = sqliteTable(
  'messages',
  {
    id: text('id').primaryKey(),
    conversationId: text('conversation_id')
      .notNull()
      .references(() => conversations.id, { onDelete: 'cascade' }),
    role: text('role').notNull(),
    text: text('text').notNull().default(''),
    cards: text('cards', { mode: 'json' }).$type<AgentCard[]>().notNull().default([]),
    traces: text('traces', { mode: 'json' }).$type<ToolTrace[]>().notNull().default([]),
    images: text('images', { mode: 'json' }).$type<UploadRef[]>().notNull().default([]),
    suggestions: text('suggestions', { mode: 'json' }).$type<string[]>().notNull().default([]),
    error: text('error').notNull().default(''),
    planner: text('planner').notNull().default(''),
    createdAt: integer('created_at').notNull()
  },
  (t) => [index('messages_conversation_idx').on(t.conversationId)]
)

export const proposals = sqliteTable(
  'proposals',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    conversationId: text('conversation_id')
      .notNull()
      .references(() => conversations.id, { onDelete: 'cascade' }),
    messageId: text('message_id').notNull(),
    tool: text('tool').notNull(),
    title: text('title').notNull(),
    summary: text('summary').notNull(),
    details: text('details', { mode: 'json' }).$type<{ label: string; value: string }[]>().notNull(),
    args: text('args', { mode: 'json' }).$type<Record<string, unknown>>().notNull(),
    status: text('status').notNull().default('pending'),
    result: text('result', { mode: 'json' }).$type<Proposal['result']>(),
    createdAt: integer('created_at').notNull(),
    expiresAt: integer('expires_at').notNull()
  },
  (t) => [index('proposals_user_idx').on(t.userId), index('proposals_message_idx').on(t.messageId)]
)

// ---------- 上传 ----------
export const uploads = sqliteTable('uploads', {
  id: text('id').primaryKey(),
  ownerKey: text('owner_key').notNull(),
  mime: text('mime').notNull(),
  name: text('name').notNull(),
  size: integer('size').notNull(),
  file: text('file').notNull(),
  createdAt: integer('created_at').notNull()
})

export type DbUser = typeof users.$inferSelect
export type DbSession = typeof sessions.$inferSelect
export type DbDoctor = typeof doctors.$inferSelect
export type DbAppointment = typeof appointments.$inferSelect
export type DbConversation = typeof conversations.$inferSelect
export type DbMessage = typeof messages.$inferSelect
export type DbProposal = typeof proposals.$inferSelect
export type DbUpload = typeof uploads.$inferSelect
