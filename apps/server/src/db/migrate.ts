// ============================================================
// 迁移：执行 drizzle/ 下的 SQL（启动时自动调用）
// ============================================================
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { SERVER_DIR } from '../env'
import { connect, type Db } from './index'

export const MIGRATIONS_DIR = path.resolve(SERVER_DIR, 'drizzle')

export function runMigrations(db: Db = connect()) {
  if (!existsSync(MIGRATIONS_DIR)) {
    throw new Error(`找不到迁移目录：${MIGRATIONS_DIR}，请先执行 pnpm db:generate`)
  }
  migrate(db, { migrationsFolder: MIGRATIONS_DIR })
}

if (process.argv[1] && /migrate\.ts$/.test(process.argv[1])) {
  runMigrations()
  console.log('✅ 数据库迁移完成')
}
