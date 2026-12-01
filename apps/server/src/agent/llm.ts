// ============================================================
// LLM 客户端：OpenAI 兼容 /chat/completions（流式 + 工具调用 + thinking）
// 适配智谱 BigModel，也兼容其他 OpenAI 风格网关
// ============================================================
import { env } from '../env'
import { AppError, sleep } from '../utils'

export interface ChatMessageInput {
  role: 'system' | 'user' | 'assistant' | 'tool'
  content: string | null
  tool_calls?: {
    id: string
    type: 'function'
    function: { name: string; arguments: string }
  }[]
  tool_call_id?: string
}

export interface ToolSchemaDef {
  type: 'function'
  function: {
    name: string
    description: string
    parameters: Record<string, unknown>
  }
}

export interface StreamCallbacks {
  onText(delta: string): void
  onReasoning(delta: string): void
}

export interface StreamResult {
  text: string
  reasoning: string
  toolCalls: { id: string; name: string; arguments: string }[]
  finish: string
}

export class LlmUnavailableError extends AppError {
  constructor(message: string) {
    super(503, message)
    this.name = 'LlmUnavailableError'
  }
}

interface ApiChunk {
  choices?: {
    delta?: { content?: string | null; reasoning_content?: string | null; tool_calls?: { index?: number; id?: string; function?: { name?: string; arguments?: string } }[] }
    finish_reason?: string | null
  }[]
  error?: { message?: string; code?: string }
}

/**
 * 流式对话。返回完整文本与工具调用。
 * - 首个 token 超时自动中止
 * - 429 / 1305（访问量过大）自动退避并轮换主/备模型，最多 3 次重试
 */
export async function streamChat(
  opts: {
    messages: ChatMessageInput[]
    tools?: ToolSchemaDef[]
    signal?: AbortSignal
    temperature?: number
    /** 消息含图片时自动切换到视觉模型 */
    hasImage?: boolean
    thinking?: boolean
    /** 每次因限流退避重试前回调（用于向客户端推送可见状态） */
    onRetry?: (attempt: number) => void
  },
  cb: StreamCallbacks
): Promise<StreamResult> {
  if (!env.llm.apiKey) throw new LlmUnavailableError('LLM 未配置')
  const delays = [1000, 2500, 4000] // 总等待 ≤7.5s：再久就该降级了，别让用户干等
  const models = [undefined, env.llm.fallbackModel, undefined] // 主 → 备 → 主
  let lastErr: unknown
  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      return await streamOnce(attempt === 0 ? opts : { ...opts, modelOverride: models[attempt - 1] }, cb)
    } catch (err) {
      lastErr = err
      if (err instanceof BusyError && attempt < delays.length) {
        opts.onRetry?.(attempt + 1)
        await sleep(delays[attempt], opts.signal)
        continue
      }
      throw err
    }
  }
  throw lastErr
}

class BusyError extends LlmUnavailableError {}

async function streamOnce(
  opts: { messages: ChatMessageInput[]; tools?: ToolSchemaDef[]; signal?: AbortSignal; temperature?: number; hasImage?: boolean; thinking?: boolean; modelOverride?: string },
  cb: StreamCallbacks
): Promise<StreamResult> {
  const model = opts.modelOverride || (opts.hasImage ? env.llm.visionModel : env.llm.model)
  const body: Record<string, unknown> = {
    model,
    messages: opts.messages,
    stream: true,
    temperature: opts.temperature ?? 0.7,
    thinking: { type: (opts.thinking ?? env.llm.thinking) ? 'enabled' : 'disabled' }
  }
  if (opts.tools?.length) body.tools = opts.tools
  if (opts.hasImage) {
    // 视觉模型关闭思考，保证首 token 延迟可控
    body.thinking = { type: 'disabled' }
  }

  const firstTokenTimer = setTimeout(
    () => controller.abort(new DOMException('first token timeout', 'TimeoutError')),
    env.llm.firstTokenTimeoutMs
  )
  const controller = new AbortController()
  const onOuterAbort = () => controller.abort(opts.signal?.reason ?? new DOMException('aborted', 'AbortError'))
  opts.signal?.addEventListener('abort', onOuterAbort, { once: true })

  try {
    const res = await fetch(`${env.llm.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${env.llm.apiKey}`
      },
      body: JSON.stringify(body),
      signal: controller.signal
    })

    if (res.status === 429) throw new BusyError('模型调用频率超限')
    if (!res.ok) {
      const detail = await res.text().catch(() => '')
      throw new LlmUnavailableError(`模型服务异常（${res.status}）`)
    }
    if (!res.body) throw new LlmUnavailableError('模型服务无响应')

    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    let text = ''
    let reasoning = ''
    let finish = ''
    const toolCalls: { id: string; name: string; arguments: string }[] = []

    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''
      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed.startsWith('data:')) continue
        const payload = trimmed.slice(5).trim()
        if (payload === '[DONE]') continue
        let chunk: ApiChunk
        try {
          chunk = JSON.parse(payload)
        } catch {
          continue
        }
        if (chunk.error?.message) {
          // 1305 = 智谱「访问量过大」，视为可重试
          if (String(chunk.error.code) === '1305') throw new BusyError('模型访问量过大')
          throw new LlmUnavailableError(`模型返回错误：${chunk.error.message}`)
        }
        const choice = chunk.choices?.[0]
        if (!choice) continue
        if (choice.delta?.reasoning_content) {
          reasoning += choice.delta.reasoning_content
          if (env.llm.showReasoning) cb.onReasoning(choice.delta.reasoning_content)
        }
        if (choice.delta?.content) {
          text += choice.delta.content
          cb.onText(choice.delta.content)
        }
        for (const tc of choice.delta?.tool_calls ?? []) {
          const idx = tc.index ?? toolCalls.length
          if (!toolCalls[idx]) toolCalls[idx] = { id: tc.id ?? `call_${idx}`, name: '', arguments: '' }
          if (tc.id) toolCalls[idx].id = tc.id
          // 智谱/OpenAI 两种风格：全量下发 name（覆盖）或增量下发（首片段后追加）
          if (tc.function?.name) {
            toolCalls[idx].name = tc.function.name.startsWith(toolCalls[idx].name)
              ? tc.function.name
              : toolCalls[idx].name + tc.function.name
          }
          if (tc.function?.arguments) toolCalls[idx].arguments += tc.function.arguments
        }
        if (choice.finish_reason) finish = choice.finish_reason
      }
    }

    return { text, reasoning, toolCalls: toolCalls.filter((t) => t.name), finish: finish || 'stop' }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'TimeoutError') throw new LlmUnavailableError('模型响应超时')
    if (opts.signal?.aborted) throw new DOMException('aborted', 'AbortError')
    if (err instanceof LlmUnavailableError) throw err
    throw new LlmUnavailableError('无法连接模型服务')
  } finally {
    clearTimeout(firstTokenTimer)
    opts.signal?.removeEventListener('abort', onOuterAbort)
  }
}

/** 一次性（非流式）调用，供 smoke 测试与降级判断用 */
export async function completeChat(opts: { messages: ChatMessageInput[]; tools?: ToolSchemaDef[]; temperature?: number; hasImage?: boolean }): Promise<{ text: string; toolCalls: { id: string; name: string; arguments: string }[] }> {
  let result: StreamResult | null = null
  result = await streamChat(opts, { onText: () => {}, onReasoning: () => {} })
  return { text: result.text, toolCalls: result.toolCalls }
}
