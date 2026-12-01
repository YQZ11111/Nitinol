// ============================================================
// API 方法封装（类型来自 @nitinol/shared）
// ============================================================
import { http } from '@/lib/http'
import type {
  Announcement,
  Appointment,
  Conversation,
  Doctor,
  DoctorAvailability,
  DayAvailability,
  Holiday,
  Hospital,
  MedicalRecord,
  Member,
  MoodResult,
  Preferences,
  User,
  VisitSummary,
  HealthPoint
} from '@nitinol/shared'

export interface ApiUser {
  user: User | null
}

export const api = {
  // ---- 认证 ----
  me: () => http.get<ApiUser>('/api/auth/me'),
  login: (phone: string, password: string) => http.post<{ user: User }>('/api/auth/login', { phone, password }),
  register: (input: { name: string; phone: string; password: string; gender?: string; birthYear?: string }) =>
    http.post<{ user: User }>('/api/auth/register', input),
  logout: () => http.post<{ ok: true }>('/api/auth/logout'),
  updateProfile: (patch: Partial<Pick<User, 'name' | 'gender' | 'birthYear' | 'city'>>) =>
    http.patch<{ user: User }>('/api/auth/me', patch),
  updatePreferences: (patch: Partial<Preferences>) => http.patch<{ preferences: Preferences }>('/api/auth/me/preferences', patch),

  // ---- 目录 ----
  hospitals: (q = '') => http.get<{ hospitals: Hospital[] }>(`/api/hospitals?q=${encodeURIComponent(q)}`),
  hospital: (id: string) => http.get<{ hospital: Hospital }>(`/api/hospitals/${id}`),
  announcements: (hospitalId: string) =>
    http.get<{ announcements: Announcement[] }>(`/api/hospitals/${hospitalId}/announcements`),
  departments: () => http.get<{ departments: { id: string; name: string; icon: string; note: string }[] }>('/api/departments'),
  holidays: () => http.get<{ holidays: Holiday[] }>('/api/holidays'),
  doctors: (params: { hospitalId?: string; deptId?: string; q?: string; date?: string; slot?: string }) => {
    const usp = new URLSearchParams()
    if (params.hospitalId) usp.set('hospitalId', params.hospitalId)
    if (params.deptId) usp.set('deptId', params.deptId)
    if (params.q) usp.set('q', params.q)
    if (params.date) usp.set('date', params.date)
    if (params.slot) usp.set('slot', params.slot)
    return http.get<{ doctors: (Doctor | DoctorAvailability)[] }>(`/api/doctors?${usp}`)
  },
  doctorSchedule: (id: string, days = 14) =>
    http.get<{ doctor: Doctor; days: DayAvailability[] }>(`/api/doctors/${id}/schedule?days=${days}`),

  // ---- 业务 ----
  appointments: () => http.get<{ appointments: Appointment[] }>('/api/appointments'),
  book: (input: { hospitalId: string; deptId: string; doctorId: string; date: string; slot: 'am' | 'pm'; patientId: string }) =>
    http.post<{ appointment: Appointment }>('/api/appointments', input),
  cancelAppointment: (id: string) => http.delete<{ appointment: Appointment }>(`/api/appointments/${id}`),

  members: () => http.get<{ members: Member[] }>('/api/members'),
  addMember: (input: { name: string; relation: string; gender?: string; birthYear?: string; phone?: string }) =>
    http.post<{ member: Member }>('/api/members', input),
  removeMember: (id: string) => http.delete<{ ok: true }>(`/api/members/${id}`),

  records: () => http.get<{ records: MedicalRecord[] }>('/api/records'),
  addRecord: (input: { type: string; title: string; hospital?: string; dept?: string; summary?: string; date?: string }) =>
    http.post<{ record: MedicalRecord }>('/api/records', input),
  removeRecord: (id: string) => http.delete<{ ok: true }>(`/api/records/${id}`),

  health: () => http.get<{ points: HealthPoint[] }>('/api/health'),
  addHealth: (input: { date: string; weight?: number | null; systolic?: number | null; diastolic?: number | null; heartRate?: number | null }) =>
    http.post<{ point: HealthPoint }>('/api/health', input),
  removeHealth: (id: string) => http.delete<{ ok: true }>(`/api/health/${id}`),

  mood: (answers: { questionId: string; score: number }[]) =>
    http.post<{ result: { id: string; score: number; level: MoodResult['level'] } }>('/api/mood', { answers }),

  // ---- 对话 ----
  conversations: () => http.get<{ conversations: Conversation[] }>('/api/conversations'),
  createConversation: (title = '') => http.post<{ conversation: Conversation }>('/api/conversations', { title }),
  renameConversation: (id: string, title: string) => http.patch<{ conversation: Conversation }>(`/api/conversations/${id}`, { title }),
  deleteConversation: (id: string) => http.delete<{ ok: true }>(`/api/conversations/${id}`),
  messages: (id: string) => http.get<{ conversation: Conversation; messages: unknown[] }>(`/api/conversations/${id}/messages`),

  // ---- 上传 ----
  upload: async (file: File): Promise<{ id: string; url: string; mime: string; name: string }> => {
    const form = new FormData()
    form.append('file', file)
    const res = await fetch('/api/uploads', { method: 'POST', body: form, credentials: 'same-origin' })
    const data = await res.json()
    if (!res.ok) throw new Error(data?.error ?? '上传失败')
    return data.upload
  },

  // ---- 提案 ----
  confirmProposal: (id: string) => http.post<{ proposal: { id: string; status: string; result?: unknown } }>(`/api/agent/proposals/${id}/confirm`),
  dismissProposal: (id: string) => http.post<{ ok: true }>(`/api/agent/proposals/${id}/dismiss`)
}
