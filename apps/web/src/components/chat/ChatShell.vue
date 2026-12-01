<script setup lang="ts">
// ============================================================
// 聊天壳：三栏布局（会话列表 | 消息流 | 快捷入口）——页面与侧滑面板复用
// ============================================================
import { ref, watch, nextTick, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Bot, RefreshCcw, Plus, Trash2, ShieldAlert, Sparkles } from 'lucide-vue-next'
import { useChatStore } from '@/stores/chat'
import MessageBubble from './MessageBubble.vue'
import ChatInput from './ChatInput.vue'

const chat = useChatStore()
const route = useRoute()
const router = useRouter()
const scrollEl = ref<HTMLElement | null>(null)

const quickTopics = [
  { icon: '📅', label: '节假日排班', text: '医院节假日怎么安排' },
  { icon: '📢', label: '医院公告', text: '最近有什么公告' },
  { icon: '🏥', label: '附近医院', text: '附近有什么医院' },
  { icon: '🩺', label: '症状整理', text: '我最近咳嗽三天了' },
  { icon: '🌿', label: '心情晴雨表', text: '最近心情不太好' },
  { icon: '🐍', label: '蛇伤急救', text: '我被蛇咬了怎么办' }
]

async function scrollToBottom() {
  await nextTick()
  scrollEl.value?.scrollTo({ top: scrollEl.value.scrollHeight, behavior: 'smooth' })
}

watch(() => chat.messages.map((m) => `${m.id}:${m.text.length}:${m.cards.length}:${m.traces.length}`).join('|'), scrollToBottom)
watch(() => chat.sending, scrollToBottom)

onMounted(async () => {
  await chat.loadConversations().catch(() => {})
  // URL 带 ask 参数（从首页/急救卡跳转过来）
  const ask = route.query.ask
  if (ask) {
    router.replace({ query: {} })
    await chat.send(String(ask))
  }
})

async function onAsk(text: string) {
  await chat.send(text)
}

async function newConversation() {
  await chat.newConversation()
}

async function openConversation(id: string) {
  await chat.openConversation(id)
}

async function removeConversation(id: string) {
  await chat.removeConversation(id)
}

async function reset() {
  await chat.newConversation()
}
</script>

<template>
  <div class="grid gap-4 lg:grid-cols-[240px_1fr_260px]">
    <!-- 左：会话列表 -->
    <aside class="card hidden self-start p-3 lg:block">
      <button class="btn btn-primary w-full" @click="newConversation"><Plus class="h-4 w-4" /> 新对话</button>
      <div class="mt-3 space-y-1">
        <div
          v-for="c in chat.conversations.slice(0, 12)"
          :key="c.id"
          class="group flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-2 text-sm transition-colors"
          :class="chat.activeId === c.id ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200' : 'text-ink-500 hover:bg-ink-100/70 dark:text-ink-300 dark:hover:bg-white/8'"
          @click="openConversation(c.id)"
        >
          <span class="min-w-0 flex-1 truncate">{{ c.title || '新对话' }}</span>
          <button
            class="shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
            title="删除对话"
            @click.stop="removeConversation(c.id)"
          >
            <Trash2 class="h-3.5 w-3.5 text-ink-300 hover:text-danger" />
          </button>
        </div>
        <p v-if="chat.conversations.length === 0" class="px-2.5 py-2 text-xs text-ink-300">暂无历史对话</p>
      </div>
    </aside>

    <!-- 中：消息流 -->
    <section class="card flex min-h-[calc(100vh-11rem)] flex-col overflow-hidden">
      <div class="flex items-center justify-between border-b border-ink-100 px-4 py-3 dark:border-white/8">
        <div class="flex items-center gap-2.5">
          <span class="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-400 text-white">
            <Bot class="h-5.5 w-5.5" />
            <span class="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card bg-ok" />
          </span>
          <div>
            <p class="font-bold">涅缇诺 <span class="text-[10px] font-normal text-brand-500">Ni-Ti-Nol</span></p>
            <p class="text-xs text-ok">在线 · 24 小时陪伴</p>
          </div>
        </div>
        <button class="btn btn-ghost !py-1.5 text-xs text-ink-400" @click="reset">
          <RefreshCcw class="h-3.5 w-3.5" /> 新对话
        </button>
      </div>

      <div ref="scrollEl" class="chat-scroll flex-1 space-y-5 overflow-y-auto px-4 py-5">
        <template v-if="chat.hasMessages">
          <MessageBubble v-for="m in chat.messages" :key="m.id" :msg="m" @ask="onAsk" />
        </template>
        <div v-else class="flex h-full flex-col items-center justify-center gap-4 py-10 text-center">
          <span class="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-brand-400 text-white shadow-[var(--shadow-pop)]">
            <Bot class="h-8 w-8" />
          </span>
          <div>
            <p class="text-lg font-bold">你好，我是涅缇诺</p>
            <p class="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-ink-400">
              陌生的城市、慌张的深夜、看不懂的挂号机——随时找我，咱们一步一步来。
            </p>
          </div>
          <div class="grid w-full max-w-md grid-cols-2 gap-2 sm:grid-cols-3">
            <button v-for="t in quickTopics" :key="t.text" class="btn btn-outline justify-start text-xs" @click="onAsk(t.text)">
              <span>{{ t.icon }}</span> {{ t.label }}
            </button>
          </div>
        </div>
      </div>

      <ChatInput />
    </section>

    <!-- 右：小贴士 -->
    <aside class="hidden flex-col gap-4 self-start lg:flex">
      <div class="card p-4">
        <p class="flex items-center gap-2 font-bold"><Sparkles class="h-4 w-4 text-brand-500" /> 试试这样问</p>
        <div class="mt-2.5 flex flex-col gap-1.5">
          <button v-for="t in quickTopics" :key="t.text" class="btn btn-ghost justify-start text-left text-xs" @click="onAsk(t.text)">
            <span>{{ t.icon }}</span> {{ t.label }}
          </button>
        </div>
      </div>
      <div class="card bg-brand-50/70 p-4 dark:bg-brand-900/25">
        <p class="font-bold">就医小贴士</p>
        <ul class="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-500 dark:text-ink-300">
          <li>· 带上身份证与医保卡（电子医保码也行）</li>
          <li>· 就诊摘要提前给医生，沟通快一倍</li>
          <li>· 空腹检查项目，前一晚 10 点后别进食</li>
          <li>· 正在吃的药，连盒子一起带上</li>
        </ul>
      </div>
      <div class="rounded-xl border border-amber-200 bg-warn-soft p-3 text-xs leading-relaxed text-warn dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
        <ShieldAlert class="mr-1 inline h-3.5 w-3.5" />
        涅缇诺是 AI 伙伴，提供的信息不能替代医生面诊。紧急情况请直接拨打 120。
      </div>
    </aside>
  </div>
</template>
