<script setup lang="ts">
// ============================================================
// 消息气泡：头像 / Markdown 文本 / 图片 / 工具轨迹 / 卡片 / 建议
// ============================================================
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import MarkdownIt from 'markdown-it'
import DOMPurify from 'dompurify'
import { Wrench, Bot, UserRound, CircleStop, FileCheck, Check, X } from 'lucide-vue-next'
import type { AgentCard, Proposal } from '@nitinol/shared'
import type { UiMessage, UiProposal } from '@/stores/chat'
import { useChatStore } from '@/stores/chat'
import CatalogCards from '@/components/cards/CatalogCards.vue'
import CareCards from '@/components/cards/CareCards.vue'

const props = defineProps<{ msg: UiMessage }>()
const emit = defineEmits<{ (e: 'ask', text: string): void }>()

const chat = useChatStore()

const md = new MarkdownIt({ html: false, linkify: true, breaks: true })
const html = computed(() => DOMPurify.sanitize(md.render(props.msg.text || '')))

const PLANNER_LABEL = { llm: 'GLM 驱动', rules: '规则引擎' }

/** 等待首字时的轮换提示文案 */
const WAIT_HINTS = ['正在思考…', '查资料需要一点时间…', '马上就好…']
const hintIdx = ref(0)
let hintTimer: ReturnType<typeof setInterval> | undefined
const waiting = computed(() => props.msg.role === 'assistant' && props.msg.streaming && !props.msg.text && props.msg.traces.length === 0)

watch(
  waiting,
  (w) => {
    clearInterval(hintTimer)
    if (w) {
      hintIdx.value = 0
      hintTimer = setInterval(() => {
        hintIdx.value = Math.min(hintIdx.value + 1, WAIT_HINTS.length - 1)
      }, 6000)
    }
  },
  { immediate: true }
)
onBeforeUnmount(() => clearInterval(hintTimer))

function onAsk(text: string) {
  emit('ask', text)
}

// 提案状态以 store 中的实时版本为准
function liveProposal(p: Proposal): UiProposal {
  return chat.proposals[p.id] ?? { ...p }
}
</script>

<template>
  <div class="msg-enter flex w-full gap-3" :class="msg.role === 'user' ? 'flex-row-reverse' : ''">
    <!-- 头像 -->
    <div v-if="msg.role === 'assistant'" class="mt-1 shrink-0">
      <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-400 text-white">
        <Bot class="h-5 w-5" />
      </span>
    </div>
    <div v-else class="mt-1 shrink-0">
      <span class="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700 dark:bg-brand-900 dark:text-brand-200">
        {{ chat ? '我' : '我' }}
      </span>
    </div>

    <div class="flex min-w-0 max-w-[88%] flex-col gap-2 sm:max-w-[80%]" :class="msg.role === 'user' ? 'items-end' : 'items-start'">
      <!-- 图片 -->
      <div v-if="msg.images.length" class="flex flex-wrap gap-2">
        <img
          v-for="img in msg.images"
          :key="img.id"
          :src="img.url"
          alt="上传的图片"
          class="max-h-52 max-w-full rounded-xl border border-ink-100 object-cover shadow-[var(--shadow-soft)] dark:border-white/10"
        />
      </div>

      <!-- 用户文本 -->
      <div
        v-if="msg.text && msg.role === 'user'"
        class="whitespace-pre-line rounded-2xl rounded-br-md bg-brand-600 px-4 py-2.5 text-[15px] leading-relaxed text-white"
      >
        {{ msg.text }}
      </div>

      <!-- 等待首字：思考动效 -->
      <div
        v-if="waiting"
        class="w-full max-w-full rounded-2xl rounded-bl-md bg-card px-4 py-3.5 shadow-[var(--shadow-soft)]"
      >
        <div class="flex items-center gap-2.5">
          <div class="flex gap-1">
            <span class="typing-dot h-2 w-2 rounded-full bg-brand-400" />
            <span class="typing-dot h-2 w-2 rounded-full bg-brand-400" />
            <span class="typing-dot h-2 w-2 rounded-full bg-brand-400" />
          </div>
          <span class="text-xs text-ink-400">{{ WAIT_HINTS[hintIdx] }}</span>
        </div>
      </div>

      <!-- 工具轨迹 -->
      <div v-if="msg.traces.length" class="flex max-w-full flex-col gap-1">
        <div
          v-for="t in msg.traces"
          :key="t.id"
          class="flex items-center gap-1.5 text-xs text-ink-400"
        >
          <Wrench
            class="h-3.5 w-3.5"
            :class="t.status === 'running' ? 'animate-pulse text-brand-500' : t.status === 'error' ? 'text-danger' : 'text-ok'"
          />
          {{ t.label }}<span v-if="t.status === 'running'">…</span>
          <span v-else-if="t.status === 'error'" class="text-danger">✕</span>
          <span v-else class="text-ok">✓</span>
        </div>
      </div>

      <!-- 助手文本（Markdown + 流式光标） -->
      <div
        v-if="msg.text && msg.role === 'assistant'"
        class="markdown-body w-full max-w-full overflow-hidden rounded-2xl rounded-bl-md bg-card px-4 py-3 text-[15px] leading-relaxed shadow-[var(--shadow-soft)]"
        :class="msg.streaming ? 'stream-cursor' : ''"
      >
        <div v-html="html" />
      </div>

      <!-- 错误 -->
      <div v-if="msg.error" class="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger dark:bg-danger/15 dark:text-red-300">
        {{ msg.error }}
      </div>

      <!-- 卡片 -->
      <template v-if="msg.role === 'assistant'">
        <div v-for="(card, i) in msg.cards" :key="i" class="w-full max-w-full">
          <CareCards :card="card" @ask="onAsk" />
          <CatalogCards v-if="!['visit_summary', 'emergency', 'mood_quiz', 'mood_result'].includes(card.type)" :card="card" @ask="onAsk" />
        </div>

        <!-- 写操作提案：确认后才会执行 -->
        <div
          v-for="pRaw in msg.proposals ?? []"
          :key="pRaw.id"
          class="w-full max-w-full rounded-[var(--radius-card)] border bg-card p-4"
          :class="liveProposal(pRaw).status === 'pending' ? 'border-brand-300 dark:border-brand-700' : 'border-ink-100 opacity-70 dark:border-white/10'"
        >
          <template v-if="liveProposal(pRaw).status === 'pending'">
            <div class="flex items-center gap-2">
              <FileCheck class="h-4.5 w-4.5 shrink-0 text-brand-600 dark:text-brand-300" />
              <p class="min-w-0 flex-1 font-bold">{{ liveProposal(pRaw).title }}</p>
              <span class="badge badge-brand shrink-0">待确认</span>
            </div>
            <p class="mt-1.5 text-sm text-ink-500 dark:text-ink-300">{{ liveProposal(pRaw).summary }}</p>
            <dl v-if="liveProposal(pRaw).details.length" class="mt-2.5 grid gap-1.5 text-xs sm:grid-cols-2">
              <div v-for="d in liveProposal(pRaw).details" :key="d.label" class="flex gap-1.5 rounded-lg bg-ink-50 px-2.5 py-1.5 dark:bg-white/5">
                <dt class="shrink-0 text-ink-400">{{ d.label }}</dt>
                <dd class="min-w-0 flex-1 truncate">{{ d.value }}</dd>
              </div>
            </dl>
            <div class="mt-3 flex items-center justify-end gap-2">
              <button class="btn btn-outline !py-1.5 text-xs" @click="chat.dismissProposal(pRaw.id)">
                <X class="h-3.5 w-3.5" /> 忽略
              </button>
              <button class="btn btn-primary !py-1.5 text-xs" :disabled="liveProposal(pRaw).confirming" @click="chat.confirmProposal(pRaw.id)">
                <Check class="h-3.5 w-3.5" /> {{ liveProposal(pRaw).confirming ? '执行中…' : '确认执行' }}
              </button>
            </div>
            <p class="mt-2 text-[11px] text-ink-300 dark:text-ink-500">写操作需要你确认后才会执行 · 提案 15 分钟内有效</p>
          </template>
          <template v-else>
            <div class="flex items-center gap-2 text-sm">
              <FileCheck class="h-4 w-4 text-ok" />
              <span class="font-medium">{{ liveProposal(pRaw).title }}</span>
              <span class="badge ml-auto" :class="liveProposal(pRaw).status === 'confirmed' ? 'badge-ok' : 'badge-neutral'">
                {{ liveProposal(pRaw).status === 'confirmed' ? '已确认执行' : liveProposal(pRaw).status === 'dismissed' ? '已忽略' : '已过期' }}
              </span>
            </div>
          </template>
        </div>
      </template>

      <!-- 建议 -->
      <div v-if="msg.suggestions.length && !msg.streaming" class="flex max-w-full flex-wrap gap-2">
        <button v-for="s in msg.suggestions" :key="s" class="btn btn-outline !py-1.5 text-xs" @click="onAsk(s)">
          {{ s }}
        </button>
      </div>

      <!-- 元信息：流式期间显示停止按钮；结束后显示规划器徽标 -->
      <div v-if="msg.role === 'assistant' && (msg.streaming || msg.planner)" class="flex items-center gap-2 text-[11px] text-ink-300 dark:text-ink-500">
        <span v-if="msg.planner" class="badge badge-neutral !px-1.5 !text-[10px]">{{ PLANNER_LABEL[msg.planner] }}</span>
        <span v-if="msg.streaming" class="text-brand-500">涅缇诺正在输入…</span>
        <button v-if="msg.streaming" class="btn btn-ghost !p-1 text-xs" @click="chat.stop()">
          <CircleStop class="h-3.5 w-3.5" /> 停止
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.markdown-body :deep(p) {
  margin: 0.25em 0;
}
.markdown-body :deep(p:first-child) {
  margin-top: 0;
}
.markdown-body :deep(p:last-child) {
  margin-bottom: 0;
}
.markdown-body :deep(ul) {
  list-style: disc;
  padding-left: 1.25em;
  margin: 0.4em 0;
}
.markdown-body :deep(ol) {
  list-style: decimal;
  padding-left: 1.25em;
  margin: 0.4em 0;
}
.markdown-body :deep(code) {
  background: var(--color-ink-100);
  border-radius: 4px;
  padding: 0.1em 0.4em;
  font-size: 0.85em;
}
.dark .markdown-body :deep(code) {
  background: rgb(255 255 255 / 0.08);
}
.markdown-body :deep(a) {
  color: var(--color-brand-600);
  text-decoration: underline;
}
.dark .markdown-body :deep(a) {
  color: var(--color-brand-300);
}
.msg-enter {
  animation: msg-in 0.25s var(--ease-out-quart);
}
@keyframes msg-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
