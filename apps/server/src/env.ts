// ============================================================
// 环境变量：从 apps/server/.env 读取（不依赖 dotenv），进程环境变量优先
// ============================================================
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))

/** 向上找到 apps/server 目录（含 package.json 且 name 为 @nitinol/server） */
function findServerDir(start: string): string {
  let dir = start
  for (let i = 0; i < 6; i++) {
    const pkg = path.join(dir, 'package.json')
    if (existsSync(pkg)) {
      try {
        if (JSON.parse(readFileSync(pkg, 'utf8')).name === '@nitinol/server') return dir
      } catch {
        /* ignore */
      }
    }
    const parent = path.dirname(dir)
    if (parent === dir) break
    dir = parent
  }
  return start
}

export const SERVER_DIR = findServerDir(here)

function loadDotEnv(file: string) {
  if (!existsSync(file)) return false
  const raw = readFileSync(file, 'utf8')
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/)
    if (!m) continue
    const [, key, value] = m
    if (process.env[key] === undefined) {
      process.env[key] = value.replace(/^["']|["']$/g, '')
    }
  }
  return true
}

// 候选位置：cwd/.env、apps/server/.env、仓库根/.env
for (const candidate of [path.resolve(SERVER_DIR, '.env'), path.resolve(process.cwd(), '.env'), path.resolve(SERVER_DIR, '../../.env')]) {
  if (loadDotEnv(candidate)) break
}

const str = (key: string, fallback = '') => (process.env[key] ?? fallback).trim()
const bool = (key: string, fallback: boolean) => {
  const v = process.env[key]
  if (v === undefined || v === '') return fallback
  return ['1', 'true', 'yes', 'on'].includes(v.toLowerCase())
}

const resolveDataPath = (p: string) => (path.isAbsolute(p) ? p : path.resolve(SERVER_DIR, p))

export const env = {
  nodeEnv: str('NODE_ENV', 'development'),
  isProd: str('NODE_ENV', 'development') === 'production',
  port: Number(str('PORT', '8787')),
  webOrigin: str('WEB_ORIGIN', 'http://localhost:5173'),
  databasePath: resolveDataPath(str('DATABASE_PATH', '../../data/nitinol.db')),
  dataDir: '' as string,
  llm: {
    baseUrl: str('LLM_BASE_URL', 'https://open.bigmodel.cn/api/paas/v4').replace(/\/+$/, ''),
    apiKey: str('LLM_API_KEY'),
    model: str('LLM_MODEL', 'glm-4.7-flash'),
    fallbackModel: str('LLM_FALLBACK_MODEL', 'glm-4.5-flash'),
    visionModel: str('LLM_VISION_MODEL', 'glm-4.6v-flash'),
    thinking: bool('LLM_THINKING', true),
    showReasoning: bool('LLM_SHOW_REASONING', false),
    firstTokenTimeoutMs: Number(str('LLM_FIRST_TOKEN_TIMEOUT_MS', '45000')),
    totalTimeoutMs: Number(str('LLM_TOTAL_TIMEOUT_MS', '120000'))
  },
  /** 会话有效期（天） */
  sessionDays: Number(str('SESSION_DAYS', '30'))
}

env.dataDir = path.dirname(env.databasePath)

/** 启动时打印一行配置概览（绝不包含 Key） */
export function describeEnv(): string {
  const hasKey = env.llm.apiKey ? '已配置' : '未配置（将使用内置规则引擎）'
  return `LLM: ${env.llm.model} @ ${env.llm.baseUrl} · Key ${hasKey} · DB: ${path.relative(process.cwd(), env.databasePath)}`
}
