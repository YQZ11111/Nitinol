// ============================================================
// 数据库连接（唯一入口；如需更换驱动只改这里）
// ============================================================
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { env } from '../env'
import * as schema from './schema'

let instance: ReturnType<typeof makeDb> | null = null

function makeDb() {
  mkdirSync(path.dirname(env.databasePath), { recursive: true })
  const sqlite = new Database(env.databasePath)
  sqlite.pragma('journal_mode = WAL')
  sqlite.pragma('foreign_keys = ON')
  sqlite.pragma('busy_timeout = 5000')
  return drizzle(sqlite, { schema })
}

export function connect() {
  if (!instance) instance = makeDb()
  return instance
}

/** 测试用：内存库 */
export function connectMemory() {
  const sqlite = new Database(':memory:')
  sqlite.pragma('foreign_keys = ON')
  return drizzle(sqlite, { schema })
}

export type Db = ReturnType<typeof connect>

export { schema }
