// ============================================================
// 涅缇诺 · API 输入校验（Zod）—— 服务端做权威校验，前端复用做表单校验
// ============================================================
import { z } from 'zod'
import { BOOKING_WINDOW_DAYS, MOOD_QUESTIONS, RECORD_TYPES, RELATIONS } from './constants'
import { isDateKey } from './dates'

export const phoneSchema = z.string().regex(/^1\d{10}$/, '请输入正确的 11 位手机号')
export const passwordSchema = z
  .string()
  .min(8, '密码至少 8 位')
  .max(72, '密码过长')
export const nameSchema = z.string().trim().min(1, '请填写姓名').max(20, '姓名过长')
export const genderSchema = z.enum(['女', '男', '保密'])
export const birthYearSchema = z
  .string()
  .trim()
  .refine((v) => v === '' || /^\d{4}$/.test(v), '出生年份格式应为 4 位数字')

export const registerSchema = z.object({
  name: nameSchema,
  phone: phoneSchema,
  password: passwordSchema,
  gender: genderSchema.optional().default('保密'),
  birthYear: birthYearSchema.optional().default(''),
  city: z.string().trim().max(30).optional().default('滨江市')
})

export const loginSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(1, '请输入密码').max(72)
})

export const updateProfileSchema = z
  .object({
    name: nameSchema.optional(),
    gender: genderSchema.optional(),
    birthYear: birthYearSchema.optional(),
    city: z.string().trim().max(30).optional()
  })
  .refine((v) => Object.keys(v).length > 0, { message: '没有要更新的内容' })

export const preferencesSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']).optional(),
  elderly: z.boolean().optional()
})

export const memberSchema = z.object({
  name: nameSchema,
  relation: z.enum(RELATIONS),
  gender: genderSchema.optional().default('保密'),
  birthYear: birthYearSchema.optional().default(''),
  phone: phoneSchema.optional().or(z.literal('')).default('')
})

export const slotSchema = z.enum(['am', 'pm'])

export const bookSchema = z.object({
  hospitalId: z.string().min(1).max(32),
  deptId: z.string().min(1).max(32),
  doctorId: z.string().min(1).max(64),
  date: z.string().refine(isDateKey, '日期格式应为 YYYY-MM-DD'),
  slot: slotSchema,
  /** 'self' 或家庭成员 id */
  patientId: z.string().min(1).max(64)
})

export const recordSchema = z.object({
  type: z.enum(RECORD_TYPES).default('门诊记录'),
  title: z.string().trim().min(1, '请填写标题').max(60),
  hospital: z.string().trim().max(60).optional().default(''),
  dept: z.string().trim().max(30).optional().default(''),
  summary: z.string().trim().max(2000).optional().default(''),
  date: z.string().refine(isDateKey, '日期格式应为 YYYY-MM-DD').optional(),
  attachments: z.array(z.string().max(64)).max(6).optional().default([])
})

const num = (min: number, max: number) =>
  z
    .union([z.number(), z.null(), z.literal('')])
    .optional()
    .transform((v) => (v === '' || v === null || v === undefined ? null : Number(v)))
    .refine((v) => v === null || (v >= min && v <= max), { message: `数值应在 ${min}—${max} 之间` })
    .transform((v) => (v === undefined ? null : v))

export const healthSchema = z.object({
  date: z.string().refine(isDateKey, '日期格式应为 YYYY-MM-DD'),
  weight: num(1, 500),
  systolic: num(40, 300),
  diastolic: num(30, 200),
  heartRate: num(20, 250)
})

export const moodSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string(),
        score: z.number().int().min(0).max(3)
      })
    )
    .length(MOOD_QUESTIONS.length, `请回答全部 ${MOOD_QUESTIONS.length} 个问题`)
})

export const chatRequestSchema = z.object({
  conversationId: z.string().min(1).max(64).optional(),
  text: z.string().trim().min(1, '请输入内容').max(2000, '内容过长，请分几次发送'),
  imageIds: z.array(z.string().min(1).max(64)).max(2, '最多上传 2 张图片').optional().default([])
})

export const conversationCreateSchema = z.object({
  title: z.string().trim().max(40).optional().default('')
})

export const conversationRenameSchema = z.object({
  title: z.string().trim().min(1).max(40)
})

export const idParam = z.string().min(1).max(64)

/** 预约日期必须在可预约窗口内（含今天） */
export function isBookableDate(date: string, today: string): boolean {
  const diff = (Date.parse(date) - Date.parse(today)) / 86400000
  return diff >= 0 && diff < BOOKING_WINDOW_DAYS
}

/** 把 Zod 错误压成一句话 */
export function formatZodError(error: z.ZodError): string {
  const parts = error.issues.map((i) => {
    const path = i.path.map(String).join('.')
    return path ? `${path}：${i.message}` : i.message
  })
  return parts[0] ?? '输入有误'
}

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type MemberInput = z.infer<typeof memberSchema>
export type BookInput = z.infer<typeof bookSchema>
export type RecordInput = z.infer<typeof recordSchema>
export type HealthInput = z.infer<typeof healthSchema>
export type MoodInput = z.infer<typeof moodSchema>
export type ChatRequest = z.infer<typeof chatRequestSchema>
