// ============================================================
// 全仓 API Key 泄漏扫描：pnpm check:secrets
// 匹配智谱 Key 格式（32hex.16alnum）及常见 OpenAI 风格前缀
// apps/server/.env 是唯一允许出现 Key 的文件
// ============================================================
import { execSync } from 'node:child_process'

const PATTERNS = [
  /[0-9a-f]{32}\.[0-9A-Za-z]{16}/, // 智谱：id.secret
  /sk-[A-Za-z0-9]{20,}/ // OpenAI 风格
]

const IGNORE_FILES = [/apps[\\/]server[\\/]\.env$/, /node_modules/, /package-lock\.yaml/, /pnpm-lock\.yaml/]

let files = []
try {
  files = execSync('git ls-files', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(Boolean)
} catch {
  // 非 git 仓库：回退为目录遍历
  const { readdirSync, statSync } = await import('node:fs')
  const { join } = await import('node:path')
  const skip = new Set(['node_modules', '.zcode', 'dist', 'data', '.git'])
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      if (skip.has(name)) continue
      const p = join(dir, name)
      if (statSync(p).isDirectory()) walk(p)
      else files.push(p.replaceAll('\\', '/'))
    }
  }
  walk(process.cwd())
}

let leaked = 0
for (const file of files) {
  if (IGNORE_FILES.some((re) => re.test(file))) continue
  const { readFileSync } = await import('node:fs')
  let content = ''
  try {
    content = readFileSync(file, 'utf8')
  } catch {
    continue
  }
  for (const re of PATTERNS) {
    if (re.test(content)) {
      console.error(`❌ 疑似 Key 泄漏: ${file}`)
      leaked++
    }
  }
}

if (leaked === 0) console.log('✅ 未发现 API Key 泄漏（apps/server/.env 除外）')
else {
  console.error(`共 ${leaked} 个文件疑似泄漏。Key 只允许存在于 apps/server/.env`)
  process.exit(1)
}
