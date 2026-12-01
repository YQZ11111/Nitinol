// ============================================================
// 上传：图片（用于视觉模型识别蛇/伤口/报告），白名单 + 大小限制 + 随机文件名
// ============================================================
import { Hono } from 'hono'
import { eq } from 'drizzle-orm'
import { mkdirSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { env } from '../env'
import { schema, type Db } from '../db'
import { AppError, newId } from '../utils'
import { getAuth } from '../middleware/auth'
import { ratePresets } from '../middleware/rateLimit'

const { uploads } = schema

const MIME_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif'
}
const MAX_SIZE = 5 * 1024 * 1024

export function uploadRoutes(db: Db) {
  const app = new Hono()

  app.post('/', ratePresets.upload, async (c) => {
    const auth = getAuth(c)
    const form = await c.req.formData().catch(() => null)
    const file = form?.get('file')
    if (!(file instanceof File)) throw new AppError(400, '请选择要上传的图片')
    if (file.size > MAX_SIZE) throw new AppError(400, '图片不能超过 5MB')
    const mime = file.type.toLowerCase()
    const ext = MIME_EXT[mime]
    if (!ext) throw new AppError(400, '仅支持 JPG / PNG / WebP / GIF 图片')

    const id = newId('up')
    const dir = path.join(env.dataDir, 'uploads')
    mkdirSync(dir, { recursive: true })
    const filename = `${id}.${ext}`
    const buf = Buffer.from(await file.arrayBuffer())
    await writeFile(path.join(dir, filename), buf)

    db.insert(uploads)
      .values({
        id,
        ownerKey: auth.ownerKey,
        mime,
        name: (file.name || 'image').slice(0, 80),
        size: file.size,
        file: path.join(dir, filename),
        createdAt: Date.now()
      })
      .run()

    return c.json({ upload: { id, url: `/api/uploads/${id}`, mime, name: file.name } }, 201)
  })

  app.get('/:id', async (c) => {
    const auth = getAuth(c)
    const row = db.select().from(uploads).where(eq(uploads.id, String(c.req.param('id')))).get()
    if (!row || row.ownerKey !== auth.ownerKey) throw new AppError(404, '文件不存在')
    const accepted = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
    if (!accepted.includes(row.mime)) throw new AppError(404, '文件不存在')
    const data = await readFile(row.file)
    c.header('content-type', row.mime)
    c.header('cache-control', 'private, max-age=86400')
    c.header('x-content-type-options', 'nosniff')
    return c.body(new Uint8Array(data))
  })

  return app
}

