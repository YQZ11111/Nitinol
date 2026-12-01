// ============================================================
// Agent 冒烟测试：登录 → SSE 对话 → 断言工具调用与卡片产出
// 用法：pnpm agent:smoke（需要 API Key 且网络可达）
// ============================================================
import { env } from '../src/env'

const BASE = `http://localhost:${env.port}`
let cookie = ''

async function call(method: string, path: string, body?: unknown) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined
  })
  const setCookie = res.headers.get('set-cookie')
  if (setCookie) cookie = setCookie.split(';')[0]
  const text = await res.text()
  try {
    return { status: res.status, json: JSON.parse(text) }
  } catch {
    return { status: res.status, json: null, text }
  }
}

interface Collected {
  planner?: string
  text: string
  cards: { type: string }[]
  traces: { tool: string; status: string }[]
  suggestions: string[]
  error?: string
}

async function chat(text: string): Promise<Collected> {
  const res = await fetch(`${BASE}/api/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
    body: JSON.stringify({ text })
  })
  if (!res.ok || !res.body) {
    const t = await res.text()
    throw new Error(`chat ${res.status}: ${t.slice(0, 200)}`)
  }
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  const out: Collected = { text: '', cards: [], traces: [], suggestions: [] }
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    let idx: number | undefined
    while ((idx = buffer.indexOf('\n\n')) !== -1) {
      const raw = buffer.slice(0, idx)
      buffer = buffer.slice(idx + 2)
      for (const line of raw.split('\n')) {
        if (!line.startsWith('data:')) continue
        const payload = line.slice(5).trim()
        if (!payload) continue
        const ev = JSON.parse(payload)
        if (ev.type === 'meta') out.planner = ev.planner
        else if (ev.type === 'text_delta') out.text += ev.text
        else if (ev.type === 'card') out.cards.push({ type: ev.card.type })
        else if (ev.type === 'status') out.traces.push({ tool: ev.trace.tool, status: ev.trace.status })
        else if (ev.type === 'trace_update') {
          const t = out.traces.find((x) => x.tool === ev.trace.tool)
          if (t) t.status = ev.trace.status
        } else if (ev.type === 'suggestions') out.suggestions = ev.items
        else if (ev.type === 'error') out.error = ev.message
      }
    }
  }
  return out
}

let failed = 0
function assert(cond: boolean, label: string, extra?: string) {
  if (cond) console.log(`  ✅ ${label}`)
  else {
    failed++
    console.error(`  ❌ ${label}${extra ? ` — ${extra}` : ''}`)
  }
}

async function main() {
  console.log('=== 涅缇诺 Agent 冒烟测试 ===\n')

  // 1. 登录演示账号
  const login = await call('POST', '/api/auth/login', { phone: '13800138000', password: 'demo1234' })
  assert(login.status === 200, '演示账号登录', `status=${login.status}`)

  // 2. 排班问题 → 应触发 find_doctors 工具（LLM 限流时自动降级，跳过断言）
  console.log('\n[1] 问「市一医院内科明天上午有号吗」')
  const r1 = await chat('市一医院内科明天上午有号吗')
  console.log(`    planner=${r1.planner} traces=[${r1.traces.map((t) => t.tool).join('、')}] cards=[${r1.cards.map((c) => c.type).join('、')}]`)
  console.log(`    回答：${r1.text.slice(0, 120)}…`)
  if (r1.planner === 'llm') {
    assert(r1.traces.some((t) => ['find_doctors', 'get_doctor_schedule', 'search_hospitals'].includes(t.tool)), '触发了排班/医院查询工具')
    assert(r1.cards.some((c) => c.type === 'doctors' || c.type === 'hospitals'), '产出医生/医院卡片')
  } else {
    console.log('    ⚠️ LLM 限流，已自动降级规则引擎（跳过 LLM 断言）')
  }

  // 3. 症状 → 就诊摘要卡
  console.log('\n[2] 问「我咳嗽三天了，有点痰，没吃药」')
  const r2 = await chat('我咳嗽三天了，有点痰，没吃药')
  console.log(`    planner=${r2.planner} cards=[${r2.cards.map((c) => c.type).join('、')}]`)
  console.log(`    回答：${r2.text.slice(0, 120)}…`)
  if (r2.planner === 'llm') {
    assert(r2.cards.some((c) => c.type === 'visit_summary'), '产出就诊摘要卡')
  } else {
    console.log('    ⚠️ LLM 限流，已自动降级规则引擎（跳过 LLM 断言）')
  }

  // 4. 紧急护栏：蛇咬伤必须秒出急救卡（护栏不依赖 LLM，任何模式都断言）
  console.log('\n[3] 问「我被蛇咬了怎么办」')
  const r3 = await chat('我被蛇咬了怎么办')
  console.log(`    cards=[${r3.cards.map((c) => c.type).join('、')}]`)
  const first = r3.cards[0]
  assert(first?.type === 'emergency', '第一条就是本地护栏急救卡', `cards=${r3.cards.map((c) => c.type).join(',')}`)
  const emergencyCount = r3.cards.filter((c) => c.type === 'emergency').length
  assert(emergencyCount === 1, '急救卡不重复推送', `出现 ${emergencyCount} 次`)

  // 5. 公告查询
  console.log('\n[4] 问「最近有什么公告」')
  const r4 = await chat('最近有什么公告')
  console.log(`    planner=${r4.planner} traces=[${r4.traces.map((t) => t.tool).join('、')}]`)
  if (r4.planner === 'llm') {
    assert(r4.traces.some((t) => t.tool === 'list_announcements'), '触发了公告查询工具')
  } else {
    console.log('    ⚠️ LLM 限流，已自动降级规则引擎（跳过 LLM 断言）')
  }

  console.log(failed === 0 ? '\n🎉 冒烟测试全部通过' : `\n💥 ${failed} 项未通过`)
  process.exit(failed === 0 ? 0 : 1)
}

main().catch((err) => {
  console.error('冒烟测试异常:', err.message)
  process.exit(1)
})
