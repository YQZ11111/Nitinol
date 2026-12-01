// ============================================================
// 认证与账号路由
// ============================================================
import { Hono } from 'hono'
import { eq } from 'drizzle-orm'
import { preferencesSchema, registerSchema, loginSchema, updateProfileSchema, formatZodError } from '@nitinol/shared'
import { schema, type Db } from '../db'
import { AppError } from '../utils'
import { doLogin, doLogout, doRegister, getAuth, publicUser, requireUser } from '../middleware/auth'
import { ratePresets } from '../middleware/rateLimit'

const { users } = schema

export function authRoutes(db: Db) {
  const app = new Hono()

  app.post('/register', ratePresets.auth, async (c) => {
    const parsed = registerSchema.safeParse(await c.req.json().catch(() => ({})))
    if (!parsed.success) throw new AppError(400, formatZodError(parsed.error))
    const user = await doRegister(db, c, parsed.data)
    return c.json({ user: publicUser(user) }, 201)
  })

  app.post('/login', ratePresets.auth, async (c) => {
    const parsed = loginSchema.safeParse(await c.req.json().catch(() => ({})))
    if (!parsed.success) throw new AppError(400, formatZodError(parsed.error))
    const user = await doLogin(db, c, parsed.data.phone, parsed.data.password)
    return c.json({ user: publicUser(user) })
  })

  app.post('/logout', ratePresets.auth, (c) => {
    doLogout(db, c)
    return c.json({ ok: true })
  })

  app.get('/me', ratePresets.read, (c) => {
    const { user } = getAuth(c)
    if (!user) return c.json({ user: null })
    return c.json({ user: publicUser(user) })
  })

  app.patch('/me', ratePresets.write, async (c) => {
    const u = requireUser(c)
    const parsed = updateProfileSchema.safeParse(await c.req.json().catch(() => ({})))
    if (!parsed.success) throw new AppError(400, formatZodError(parsed.error))
    db.update(users).set(parsed.data).where(eq(users.id, u.id)).run()
    const updated = db.select().from(users).where(eq(users.id, u.id)).get()
    return c.json({ user: publicUser(updated!) })
  })

  app.patch('/me/preferences', ratePresets.write, async (c) => {
    const u = requireUser(c)
    const parsed = preferencesSchema.safeParse(await c.req.json().catch(() => ({})))
    if (!parsed.success) throw new AppError(400, formatZodError(parsed.error))
    const next = { ...u.preferences, ...parsed.data }
    db.update(users).set({ preferences: next }).where(eq(users.id, u.id)).run()
    return c.json({ preferences: next })
  })

  return app
}
