// ============================================================
// 涅缇诺 · 日期工具（全部按本地时区，避免 toISOString 的 UTC 偏移问题）
// ============================================================
export const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

const pad = (n: number) => String(n).padStart(2, '0')

export function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function todayKey(now: Date = new Date()): string {
  return toDateKey(now)
}

/** 'YYYY-MM-DD' → 本地时区当天 0 点 */
export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function isDateKey(v: unknown): v is string {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const d = parseDateKey(v)
  if (Number.isNaN(d.getTime())) return false
  // 防止 JS Date 自动进位（如 2026-02-30 → 03-02）
  const [y, m, day] = (v as string).split('-').map(Number)
  return d.getFullYear() === y && d.getMonth() === m - 1 && d.getDate() === day
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}

export function daysBetween(a: string, b: string): number {
  const ms = parseDateKey(b).getTime() - parseDateKey(a).getTime()
  return Math.round(ms / 86400000)
}

/** 'YYYY-MM-DD' → '11月29日' */
export function formatCn(key: string): string {
  const d = parseDateKey(key)
  return `${d.getMonth() + 1}月${d.getDate()}日`
}

export function weekdayOf(key: string): string {
  return WEEKDAYS[parseDateKey(key).getDay()]
}

export interface DayInfo {
  date: string
  weekday: string
  weekdayIndex: number
  label: string
  isToday: boolean
  isPast: boolean
}

/** 从 from 起连续 n 天（含 from 当天） */
export function nextDays(n: number, from: Date = new Date()): DayInfo[] {
  return Array.from({ length: n }, (_, i) => {
    const d = addDays(from, i)
    const date = toDateKey(d)
    return {
      date,
      weekday: WEEKDAYS[d.getDay()],
      weekdayIndex: d.getDay(),
      label: formatCn(date),
      isToday: i === 0,
      isPast: false
    }
  })
}

export function formatTime(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function formatDateTime(ts: number | Date): string {
  const d = typeof ts === 'number' ? new Date(ts) : ts
  return `${toDateKey(d)} ${formatTime(d)}`
}

/** 相对时间：刚刚 / 5 分钟前 / 3 小时前 / 昨天 / 11-20 */
export function relativeTime(ts: number, now: number = Date.now()): string {
  const diff = Math.max(0, now - ts)
  const min = Math.floor(diff / 60000)
  if (min < 1) return '刚刚'
  if (min < 60) return `${min} 分钟前`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr} 小时前`
  const day = Math.floor(hr / 24)
  if (day === 1) return '昨天'
  if (day < 7) return `${day} 天前`
  return toDateKey(new Date(ts)).slice(5)
}

export function maskPhone(p: string): string {
  return p.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}
