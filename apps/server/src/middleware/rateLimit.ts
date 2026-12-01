// ============================================================
// 限流中间件：内存滑动窗口（演示规模足够；多实例部署时应换 Redis）
// ============================================================
import type { Context, Next } from 'hono'
import { AppError } from '../utils'

interface Bucket {
  hits: number[]
}

const buckets = new Map<string, Bucket>()

/** 每 windowMs 最多 max 次；key 由 name + 客户端标识组成 */
export function rateLimit(name: string, max: number, windowMs: number) {
  // 定期清理，避免 Map 无限增长
  const cleaner = setInterval(() => {
    const now = Date.now()
    for (const [k, b] of buckets) {
      b.hits = b.hits.filter((t) => now - t < windowMs)
      if (b.hits.length === 0) buckets.delete(k)
    }
  }, Math.max(windowMs, 60_000))
  cleaner.unref?.()

  return async (c: Context, next: Next) => {
    const ip =
      c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
      c.req.header('x-real-ip') ||
      'local'
    const key = `${name}:${ip}`
    const now = Date.now()
    const bucket = buckets.get(key) ?? { hits: [] }
    bucket.hits = bucket.hits.filter((t) => now - t < windowMs)
    if (bucket.hits.length >= max) {
      buckets.set(key, bucket)
      const retryAfter = Math.ceil((windowMs - (now - bucket.hits[0])) / 1000)
      c.header('retry-after', String(retryAfter))
      throw new AppError(429, '操作太频繁了，请稍后再试')
    }
    bucket.hits.push(now)
    buckets.set(key, bucket)
    await next()
  }
}

/** 预设档位 */
export const ratePresets = {
  auth: rateLimit('auth', 10, 60_000),
  chat: rateLimit('chat', 20, 60_000),
  upload: rateLimit('upload', 20, 60_000),
  write: rateLimit('write', 60, 60_000),
  read: rateLimit('read', 300, 60_000)
}
