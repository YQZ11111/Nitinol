// ============================================================
// Hono app 组装
// ============================================================
import { Hono } from 'hono'
import { secureHeaders } from 'hono/secure-headers'
import { cors } from 'hono/cors'
import { serve } from '@hono/node-server'
import type { Db } from './db'
import { env } from './env'
import { AppError } from './utils'
import { authContext } from './middleware/auth'
import { ratePresets } from './middleware/rateLimit'
import { authRoutes } from './routes/auth'
import { catalogRoutes } from './routes/catalog'
import { meRoutes } from './routes/me'
import { chatRoutes } from './routes/chat'
import { proposalRoutes } from './routes/proposals'
import { uploadRoutes } from './routes/uploads'
import { runMigrations } from './db/migrate'

export function createApp(db: Db) {
  const app = new Hono()

  // ---------- 安全响应头 ----------
  app.use(
    secureHeaders({
      xFrameOptions: 'DENY',
      xContentTypeOptions: 'nosniff',
      referrerPolicy: 'no-referrer',
      xXssProtection: '1',
      strictTransportSecurity: env.isProd ? 'max-age=31536000; includeSubDomains' : false,
      contentSecurityPolicy: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'blob:'],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        connectSrc: ["'self'", env.isProd ? "'self'" : 'http://localhost:5173', 'http://127.0.0.1:5173']
      }
    })
  )

  // ---------- CORS：仅开发环境放行前端 origin，且带凭据 ----------
  if (!env.isProd) {
    app.use(
      '/api/*',
      cors({
        origin: [env.webOrigin, 'http://127.0.0.1:5173'],
        credentials: true,
        allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
        allowHeaders: ['content-type']
      })
    )
  }

  // ---------- 请求体大小限制（JSON ≤ 1MB） ----------
  app.use('/api/*', async (c, next) => {
    const len = Number(c.req.header('content-length') ?? 0)
    if (len > 1_000_000) throw new AppError(413, '请求体过大')
    await next()
  })

  app.use('/api/*', authContext(db))

  // ---------- 健康检查（先于业务路由注册，避免与 /api/health 健康数据端点冲突） ----------
  app.get('/api/health', (c) => c.json({ ok: true, time: Date.now(), planner: env.llm.apiKey ? 'llm' : 'rules' }))

  // ---------- 路由 ----------
  app.route('/api/auth', authRoutes(db))
  app.route('/api', catalogRoutes(db))
  app.route('/api', meRoutes(db))
  app.route('/api', chatRoutes(db))
  app.route('/api/agent/proposals', proposalRoutes(db))
  app.route('/api/uploads', uploadRoutes(db))

  app.onError((err, c) => {
    const status = (err as { status?: number }).status ?? (err instanceof AppError ? err.status : 500)
    const message = status < 500 && err instanceof Error ? err.message : '服务器开小差了，请稍后再试'
    if (status >= 500) {
      console.error(`[error] ${c.req.method} ${c.req.path}:`, err instanceof Error ? err.message : err)
    }
    return c.json({ error: message }, status as 500)
  })

  app.notFound((c) => c.json({ error: '接口不存在' }, 404))
  return app
}

/** 启动入口（tsx dev / node dist） */
export function startServer(db: Db) {
  runMigrations(db)
  const app = createApp(db)
  const server = serve({ fetch: app.fetch, port: env.port }, (info) => {
    console.log(`🩺 涅缇诺 API http://localhost:${info.port}`)
    console.log(`   ${env.llm.apiKey ? 'LLM 已启用' : 'LLM 未配置（规则引擎模式）'} · 前端 ${env.webOrigin}`)
  })
  return server
}
