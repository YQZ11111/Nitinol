// ============================================================
// 会话认证：token 存 httpOnly Cookie，库里只存 SHA-256；支持游客（guest）
// ============================================================
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'
import type { Context } from 'hono'
import { and, eq, gt } from 'drizzle-orm'
import { schema, type Db } from '../db'
import { env } from '../env'
import { hashPassword, newId, randomToken, sha256, verifyPassword } from '../utils'
import type { DbUser } from '../db/schema'

export const SESSION_COOKIE = 'nitinol_session'
export const GUEST_COOKIE = 'nitinol_guest'

const { sessions, users } = schema

export interface Auth {
  /** 已登录用户（null = 游客） */
  user: DbUser | null
  /** 对话归属键：user:<id> 或 guest:<id> */
  ownerKey: string
}

function readAuth(db: Db, c: Context): Auth {
  const token = getCookie(c, SESSION_COOKIE)
  let user: DbUser | null = null
  if (token) {
    const sid = sha256(token)
    const row = db
      .select({ user: users, session: sessions })
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(and(eq(sessions.id, sid), gt(sessions.expiresAt, Date.now())))
      .get()
    if (row) {
      user = row.user
      // 滑动续期：剩余时间少于一半时延长
      if (row.session.expiresAt - Date.now() < (env.sessionDays * 86400000) / 2) {
        db.update(sessions)
          .set({ expiresAt: Date.now() + env.sessionDays * 86400000, lastSeenAt: Date.now() })
          .where(eq(sessions.id, sid))
          .run()
      } else {
        db.update(sessions).set({ lastSeenAt: Date.now() }).where(eq(sessions.id, sid)).run()
      }
    }
  }
  // 游客标识：没有登录时用独立 cookie 归属对话
  let guestId = getCookie(c, GUEST_COOKIE)
  if (!user && !guestId) {
    guestId = newId('g')
    setGuestCookie(c, guestId)
  }
  return { user, ownerKey: user ? `user:${user.id}` : `guest:${guestId}` }
}

function setGuestCookie(c: Context, guestId: string) {
  setCookie(c, GUEST_COOKIE, guestId, {
    httpOnly: true,
    sameSite: 'Lax',
    secure: env.isProd,
    path: '/',
    maxAge: 180 * 86400
  })
}

/** 组装 c.get('auth')；挂在全局中间件上 */
export function authContext(db: Db) {
  return (c: Context, next: () => Promise<void>) => {
    c.set('auth', readAuth(db, c))
    return next()
  }
}

export function getAuth(c: Context): Auth {
  return c.get('auth')
}

export function requireUser(c: Context): DbUser {
  const auth = getAuth(c)
  if (!auth.user) {
    throw Object.assign(new Error('请先登录'), { status: 401 })
  }
  return auth.user
}

// ---------- 登录 / 注册 / 登出 ----------
export async function doLogin(db: Db, c: Context, phone: string, password: string): Promise<DbUser> {
  const row = db.select().from(users).where(eq(users.phone, phone)).get()
  const hash = row?.passwordHash ?? (await hashPassword(randomToken(8))) // 均衡耗时，防时序探测
  const ok = await verifyPassword(password, hash)
  if (!row || !ok) {
    // 不区分「手机号不存在」与「密码错误」
    throw Object.assign(new Error('手机号或密码不正确'), { status: 401 })
  }
  await issueSession(db, c, row.id)
  return row
}

export async function doRegister(
  db: Db,
  c: Context,
  input: { name: string; phone: string; password: string; gender?: string; birthYear?: string; city?: string }
): Promise<DbUser> {
  const existing = db.select({ id: users.id }).from(users).where(eq(users.phone, input.phone)).get()
  if (existing) {
    throw Object.assign(new Error('该手机号已注册，请直接登录'), { status: 409 })
  }
  const id = newId('u')
  db.insert(users)
    .values({
      id,
      phone: input.phone,
      name: input.name,
      passwordHash: await hashPassword(input.password),
      gender: input.gender || '保密',
      birthYear: input.birthYear || '',
      city: input.city || '滨江市',
      createdAt: Date.now()
    })
    .run()
  await issueSession(db, c, id)
  return db.select().from(users).where(eq(users.id, id)).get()!
}

async function issueSession(db: Db, c: Context, userId: string) {
  const token = randomToken(32)
  db.insert(sessions)
    .values({
      id: sha256(token),
      userId,
      createdAt: Date.now(),
      expiresAt: Date.now() + env.sessionDays * 86400000,
      lastSeenAt: Date.now(),
      userAgent: (c.req.header('user-agent') || '').slice(0, 200)
    })
    .run()
  setCookie(c, SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'Lax',
    secure: env.isProd,
    path: '/',
    maxAge: env.sessionDays * 86400
  })
}

export function doLogout(db: Db, c: Context) {
  const token = getCookie(c, SESSION_COOKIE)
  if (token) {
    db.delete(sessions).where(eq(sessions.id, sha256(token))).run()
  }
  deleteCookie(c, SESSION_COOKIE, { path: '/' })
}

// ---------- 输出映射（绝不含 passwordHash） ----------
export function publicUser(u: DbUser) {
  return {
    id: u.id,
    name: u.name,
    phone: u.phone,
    gender: u.gender,
    birthYear: u.birthYear,
    city: u.city,
    preferences: u.preferences,
    createdAt: u.createdAt
  }
}
