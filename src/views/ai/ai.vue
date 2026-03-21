<script setup lang="ts">
import { ref, onMounted, nextTick, onUnmounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import NiAvatar from '@/components/NiAvatar.vue'
import { useI18n } from '@/composables/useI18n'

const { t, locale } = useI18n()
const route = useRoute()

// --- 状态控制 ---
const isHistoryOpen = ref(false)
const isInputFocused = ref(false) // 控制输入框展开状态
const inputText = ref('')
const scrollContainer = ref<HTMLElement | null>(null)

// --- 提示词轮播相关 ---
const placeholderHints = computed(() => t('ai.placeholderHints') as string[])

const currentHintIndex = ref(0)
const displayedHint = ref('')
const isTyping = ref(true) // true: 打字中, false: 删除中
const isPaused = ref(false) // 暂停状态
let hintTimer: ReturnType<typeof setTimeout> | null = null

// 打字机效果
const typeHint = () => {
  const hints = placeholderHints.value
  const currentHint = hints[currentHintIndex.value]
  if (!currentHint) return

  if (isTyping.value) {
    // 打字阶段
    if (displayedHint.value.length < currentHint.length) {
      displayedHint.value = currentHint.slice(0, displayedHint.value.length + 1)
      hintTimer = setTimeout(typeHint, 100) // 打字速度
    } else {
      // 打完字，暂停一下再开始删除
      isPaused.value = true
      hintTimer = setTimeout(() => {
        isPaused.value = false
        isTyping.value = false
        typeHint()
      }, 1000) // 停留1秒
    }
  } else {
    // 删除阶段
    if (displayedHint.value.length > 0) {
      displayedHint.value = displayedHint.value.slice(0, -1)
      hintTimer = setTimeout(typeHint, 50) // 删除速度更快
    } else {
      // 删除完毕，切换到下一个提示词
      isTyping.value = true
      currentHintIndex.value =
        (currentHintIndex.value + 1) % placeholderHints.value.length
      hintTimer = setTimeout(typeHint, 300)
    }
  }
}

// 启动提示词轮播
const startHintRotation = () => {
  if (hintTimer) clearTimeout(hintTimer)
  typeHint()
}

// 停止提示词轮播
const stopHintRotation = () => {
  if (hintTimer) {
    clearTimeout(hintTimer)
    hintTimer = null
  }
}

// 历史会话数据
interface ChatSession {
  id: string
  title: string
  preview: string
  date: string
  time: string
  messages: Array<{
    id: number
    role: 'assistant' | 'user'
    content: string
    time: string
  }>
}

// 获取会话数据的计算属性
const getChatSessions = computed<ChatSession[]>(() => [
  {
    id: '1',
    title: t('ai.sessions.dizziness.title'),
    preview: t('ai.sessions.dizziness.preview'),
    date: t('ai.today'),
    time: '10:25',
    messages: [
      {
        id: 1,
        role: 'assistant',
        content: t('ai.welcomeMessage'),
        time: '10:24',
      },
      {
        id: 2,
        role: 'user',
        content:
          locale.value === 'zh'
            ? '我最近总是感觉头晕，尤其是早上起床的时候。'
            : 'I have been feeling dizzy lately, especially in the morning.',
        time: '10:25',
      },
      {
        id: 3,
        role: 'assistant',
        content:
          locale.value === 'zh'
            ? '头晕可能与血压、颈椎或睡眠质量有关。为了更准确地建议，请问您是否有伴随耳鸣或恶心感？'
            : 'Dizziness may be related to blood pressure, cervical spine, or sleep quality. For more accurate advice, do you have accompanying tinnitus or nausea?',
        time: '10:25',
      },
    ],
  },
  {
    id: '2',
    title: t('ai.sessions.checkup.title'),
    preview: t('ai.sessions.checkup.preview'),
    date: t('ai.yesterday'),
    time: '15:30',
    messages: [
      {
        id: 1,
        role: 'assistant',
        content:
          locale.value === 'zh'
            ? '您好，我是涅缇诺。请上传您的体检报告，我来帮您解读。'
            : 'Hello, I am Nitinol. Please upload your medical report and I will help you interpret it.',
        time: '15:28',
      },
      {
        id: 2,
        role: 'user',
        content:
          locale.value === 'zh'
            ? '帮我看看这个体检报告，肝功能那几项有点担心。'
            : 'Help me look at this medical report, I am a bit worried about the liver function items.',
        time: '15:30',
      },
      {
        id: 3,
        role: 'assistant',
        content:
          locale.value === 'zh'
            ? '您的肝功能指标ALT略高，建议1-2周后复查。同时注意清淡饮食，避免熬夜和饮酒。'
            : 'Your liver function ALT is slightly elevated. Recheck recommended in 1-2 weeks. Also, pay attention to a light diet and avoid staying up late and drinking.',
        time: '15:31',
      },
    ],
  },
  {
    id: '3',
    title: t('ai.sessions.fever.title'),
    preview: t('ai.sessions.fever.preview'),
    date: t('ai.yesterday'),
    time: '09:15',
    messages: [
      {
        id: 1,
        role: 'user',
        content:
          locale.value === 'zh'
            ? '孩子3岁，发烧38.2度，需要去医院吗？'
            : 'My child is 3 years old with a fever of 38.2°C, do we need to go to the hospital?',
        time: '09:15',
      },
      {
        id: 2,
        role: 'assistant',
        content:
          locale.value === 'zh'
            ? '38.5度以下建议先物理降温，多喝水观察。如果孩子精神好、能正常玩耍，可以在家观察24小时。'
            : 'Below 38.5°C, physical cooling is recommended first, drink more water and observe. If the child is in good spirits and can play normally, you can observe at home for 24 hours.',
        time: '09:16',
      },
    ],
  },
  {
    id: '4',
    title: t('ai.sessions.insurance.title'),
    preview: t('ai.sessions.insurance.preview'),
    date: t('ai.daysAgo', { days: 3 }),
    time: '14:20',
    messages: [
      {
        id: 1,
        role: 'user',
        content:
          locale.value === 'zh'
            ? '我是武汉医保，在上海看病怎么报销？'
            : 'I have Wuhan medical insurance, how do I get reimbursement for medical treatment in Shanghai?',
        time: '14:20',
      },
      {
        id: 2,
        role: 'assistant',
        content:
          locale.value === 'zh'
            ? '异地就医需要提前备案。您可以通过"国家医保服务平台"APP办理，备案后在上海定点医院可直接结算。'
            : 'Cross-region medical care requires prior registration. You can apply through the "National Medical Insurance Service Platform" APP, and after registration, you can settle directly at designated hospitals in Shanghai.',
        time: '14:21',
      },
    ],
  },
  {
    id: '5',
    title: t('ai.sessions.appointment.title'),
    preview: t('ai.sessions.appointment.preview'),
    date: t('ai.daysAgo', { days: 3 }),
    time: '11:00',
    messages: [
      {
        id: 1,
        role: 'user',
        content:
          locale.value === 'zh'
            ? '想预约心脏科的专家号，有什么推荐？'
            : 'I want to make an appointment with a cardiology specialist, any recommendations?',
        time: '11:00',
      },
      {
        id: 2,
        role: 'assistant',
        content:
          locale.value === 'zh'
            ? '已为您推荐上海瑞金医院心内科，周三上午有主任医师坐诊。需要我帮您查看具体预约时间吗？'
            : 'I have recommended Shanghai Ruijin Hospital Cardiology for you, with a chief physician on duty Wednesday morning. Do you need me to help you check the specific appointment time?',
        time: '11:01',
      },
    ],
  },
  {
    id: '6',
    title: t('ai.sessions.insomnia.title'),
    preview: t('ai.sessions.insomnia.preview'),
    date: t('ai.weekAgo'),
    time: '22:45',
    messages: [
      {
        id: 1,
        role: 'user',
        content:
          locale.value === 'zh'
            ? '最近总是失眠，有什么办法吗？'
            : 'I have been having insomnia lately, any solutions?',
        time: '22:45',
      },
      {
        id: 2,
        role: 'assistant',
        content:
          locale.value === 'zh'
            ? '建议睡前1小时放下手机，保持卧室安静黑暗。可以尝试冥想或温水泡脚。如果长期失眠建议就诊睡眠科。'
            : 'It is recommended to put down your phone 1 hour before bed and keep the bedroom quiet and dark. You can try meditation or warm foot baths. If insomnia persists, it is recommended to see a sleep specialist.',
        time: '22:46',
      },
    ],
  },
])

// 当前显示的会话列表
const chatSessions = ref<ChatSession[]>([])

// 当前选中的会话
const currentSessionId = ref('1')

// 当前显示的对话
const messages = ref<
  Array<{
    id: number
    role: 'assistant' | 'user'
    content: string
    time: string
  }>
>([])

// 切换会话
const selectSession = (session: ChatSession) => {
  currentSessionId.value = session.id
  messages.value = session.messages
  isHistoryOpen.value = false // 移动端关闭侧边栏
  scrollToBottom()
}

// 监听语言变化，更新会话数据
watch(
  locale,
  () => {
    const currentId = currentSessionId.value
    chatSessions.value = getChatSessions.value
    // 更新当前显示的对话
    const currentSession = chatSessions.value.find((s) => s.id === currentId)
    if (currentSession) {
      messages.value = currentSession.messages
    }
  },
  { immediate: false }, // 不在初始化时执行，避免与onMounted冲突
)

// 新建咨询
const createNewChat = (mode?: string) => {
  const modeGreeting = mode
    ? (t(`ai.modeGreetings.${mode}`) as {
        title: string
        message: string
      } | null)
    : null
  const newSession: ChatSession = {
    id: Date.now().toString(),
    title:
      modeGreeting?.title || (locale.value === 'zh' ? '新咨询' : 'New Chat'),
    preview:
      modeGreeting?.message.slice(0, 50) + '...' ||
      (locale.value === 'zh'
        ? '开始新的对话...'
        : 'Start a new conversation...'),
    date: locale.value === 'zh' ? '刚刚' : 'Just now',
    time: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
    messages: [
      {
        id: 1,
        role: 'assistant',
        content: modeGreeting?.message || t('ai.welcomeMessage'),
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      },
    ],
  }
  chatSessions.value.unshift(newSession)
  selectSession(newSession)
}

const scrollToBottom = async () => {
  await nextTick()
  if (scrollContainer.value) {
    scrollContainer.value.scrollTop = scrollContainer.value.scrollHeight
  }
}

const sendMessage = () => {
  if (!inputText.value.trim()) return

  messages.value.push({
    id: Date.now(),
    role: 'user',
    content: inputText.value,
    time: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
  })

  inputText.value = ''
  isInputFocused.value = false // 发送后折叠
  scrollToBottom()

  setTimeout(() => {
    messages.value.push({
      id: Date.now() + 1,
      role: 'assistant',
      content:
        locale.value === 'zh'
          ? '正在为您分析症状... 建议您先测量一下静息血压，并记录下数值。'
          : 'Analyzing your symptoms... I recommend measuring your resting blood pressure and recording the values.',
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    })
    scrollToBottom()
  }, 1000)
}

onMounted(() => {
  // 首先初始化会话数据
  chatSessions.value = getChatSessions.value

  // 检查是否有 mode 参数，如果有则创建对应模式的对话
  const mode = route.query.mode as string
  if (
    mode &&
    ['elderly', 'children', 'traveler', 'fever', 'pediatric'].includes(mode)
  ) {
    createNewChat(mode)
  } else {
    // 没有mode参数时才加载默认会话
    messages.value = chatSessions.value[0]?.messages || []
  }

  scrollToBottom()
  startHintRotation() // 启动提示词轮播
})

onUnmounted(() => {
  stopHintRotation() // 清理定时器
})
</script>

<template>
  <div class="ai-page-wrapper">
    <div class="main-container relative flex items-stretch gap-4">
      <Transition name="fade">
        <div
          v-if="isHistoryOpen"
          class="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm xl:hidden"
          @click="isHistoryOpen = false"
        ></div>
      </Transition>

      <aside
        :class="[
          'mica-card fixed inset-y-20 left-4 z-50 flex w-64 flex-col shadow-2xl transition-all duration-300 xl:static xl:flex xl:h-[calc(100vh-140px)] xl:w-56',
          isHistoryOpen
            ? 'translate-x-0 opacity-100'
            : '-translate-x-[120%] opacity-0 xl:translate-x-0 xl:opacity-100',
        ]"
      >
        <div class="border-b border-[var(--color-text-100)]/10 p-4">
          <button
            @click="createNewChat"
            class="btn btn-primary btn-block gap-2 rounded-xl border-none bg-[var(--color-primary-100)] text-sm font-bold text-white transition-all hover:brightness-110"
          >
            <span>+</span> {{ t('ai.newChat') }}
          </button>
        </div>
        <div class="no-scrollbar flex-1 space-y-1 overflow-y-auto p-3">
          <div
            v-for="session in chatSessions"
            :key="session.id"
            @click="selectSession(session)"
            :class="[
              'group cursor-pointer rounded-xl p-3 transition-all',
              currentSessionId === session.id
                ? 'border border-[var(--color-primary-100)]/30 bg-[var(--color-primary-100)]/15'
                : 'border border-transparent hover:bg-[var(--color-primary-100)]/10',
            ]"
          >
            <div class="flex items-start justify-between gap-2">
              <div
                :class="[
                  'truncate text-xs font-medium',
                  currentSessionId === session.id
                    ? 'font-bold text-[var(--color-primary-100)]'
                    : 'text-[var(--color-text-100)] opacity-80 group-hover:opacity-100',
                ]"
              >
                {{ session.title }}
              </div>
              <div
                class="shrink-0 text-[10px] text-[var(--color-text-200)] opacity-40"
              >
                {{ session.date }}
              </div>
            </div>
            <div
              class="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-[var(--color-text-200)] opacity-50 group-hover:opacity-70"
            >
              {{ session.preview }}
            </div>
            <div class="mt-2 flex items-center gap-2">
              <span
                v-if="session.date === t('ai.today')"
                class="rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[9px] text-emerald-500"
              >
                {{ t('ai.inProgress') }}
              </span>
              <span class="text-[10px] text-[var(--color-text-200)] opacity-30">
                {{ t('ai.messagesCount', { count: session.messages.length }) }}
              </span>
            </div>
          </div>
        </div>
      </aside>

      <main
        class="mica-card relative flex h-[calc(100vh-140px)] flex-1 flex-col overflow-hidden"
      >
        <header
          class="flex items-center justify-between border-b border-[var(--color-text-100)]/10 bg-[var(--color-text-100)]/5 p-4"
        >
          <div class="flex items-center gap-3">
            <button
              @click="isHistoryOpen = true"
              class="btn btn-ghost btn-sm btn-circle text-[var(--color-text-100)] xl:hidden"
            >
              📜
            </button>
            <NiAvatar size="lg" rounded="full" />
            <div>
              <div class="text-sm font-bold text-[var(--color-text-100)]">
                {{ t('ai.title') }}
              </div>
              <div
                class="flex items-center gap-1 text-[10px] text-[var(--color-text-200)] opacity-50"
              >
                <span
                  class="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500"
                ></span>
                {{ t('ai.thinking') }}
              </div>
            </div>
          </div>
        </header>

        <div
          ref="scrollContainer"
          class="no-scrollbar flex-1 space-y-6 overflow-y-auto p-6"
        >
          <div
            v-for="msg in messages"
            :key="msg.id"
            :class="[
              'chat',
              msg.role === 'assistant' ? 'chat-start' : 'chat-end',
            ]"
          >
            <div
              class="chat-header mb-1 text-[10px] text-[var(--color-text-200)] opacity-40"
            >
              {{
                msg.role === 'assistant'
                  ? 'Nitinol'
                  : locale === 'zh'
                    ? '您'
                    : 'You'
              }}
              ·
              {{ msg.time }}
            </div>
            <div
              :class="[
                'chat-bubble shadow-sm',
                msg.role === 'assistant' ? 'bubble-assistant' : 'bubble-user',
              ]"
            >
              {{ msg.content }}
            </div>
          </div>
        </div>

        <footer
          class="border-t border-[var(--color-text-100)]/10 bg-[var(--color-text-100)]/2 p-4 transition-all duration-300"
        >
          <div class="relative mx-auto flex max-w-2xl items-end gap-2">
            <div class="group relative flex-1">
              <textarea
                v-model="inputText"
                @focus="isInputFocused = true"
                @blur="inputText === '' ? (isInputFocused = false) : null"
                @keyup.enter.exact.prevent="sendMessage"
                placeholder=""
                :class="[
                  'textarea textarea-bordered w-full resize-none transition-all duration-300 ease-in-out',
                  'border-[var(--color-text-100)]/10 bg-[var(--color-text-100)]/5 text-sm text-[var(--color-text-100)]',
                  'focus:border-[var(--color-primary-100)] focus:ring-0 focus:outline-none',
                  isInputFocused
                    ? 'h-32 rounded-2xl pt-3'
                    : 'h-[42px] min-h-0 overflow-hidden rounded-full pt-2',
                ]"
              ></textarea>

              <!-- 自定义提示词轮播 -->
              <div
                v-if="!inputText && !isInputFocused"
                class="pointer-events-none absolute top-1/2 left-4 flex -translate-y-1/2 items-center gap-1"
              >
                <span class="text-sm text-[var(--color-text-200)]/50">{{
                  displayedHint
                }}</span>
                <span
                  class="inline-block h-4 w-[2px] animate-pulse bg-[var(--color-primary-100)]/60"
                  :class="{ 'opacity-0': isPaused }"
                ></span>
              </div>

              <!-- 默认placeholder（当轮播未启动时） -->
              <div
                v-else-if="!inputText && isInputFocused"
                class="pointer-events-none absolute top-3 left-4 text-sm text-[var(--color-text-200)]/40"
              >
                {{ t('ai.inputPlaceholder') }}
              </div>

              <div
                v-if="isInputFocused"
                class="pointer-events-none absolute bottom-2 left-4 text-[10px] text-[var(--color-text-200)] opacity-30"
              >
                {{ t('ai.inputTip') }}
              </div>
            </div>

            <button
              @click="sendMessage"
              class="btn btn-primary btn-circle h-[42px] min-h-0 w-[42px] border-none bg-[var(--color-primary-100)] shadow-[var(--color-primary-100)]/20 shadow-lg transition-transform hover:bg-[var(--color-primary-200)] active:scale-90"
            >
              🚀
            </button>
          </div>
        </footer>
      </main>
    </div>
  </div>
</template>

<style scoped>
.ai-page-wrapper {
  width: 100%;
  padding-top: 20px;
  display: flex;
  justify-content: center;
  background-color: var(--color-bg-100);
}
.main-container {
  width: 100%;
  max-width: 1100px;
  height: calc(100vh - 100px);
  padding: 0 16px;
}

.mica-card {
  background: rgba(255, 255, 255, 0.45);
  backdrop-filter: blur(20px) saturate(1.8);
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 28px;
}

.dark .mica-card {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.chat-bubble {
  max-width: 85%;
  font-size: 0.9rem;
  line-height: 1.6;
  padding: 12px 18px;
  border-radius: 20px;
}

.bubble-assistant {
  background-color: var(--color-bg-200); /* 使用浅灰色调区分 */
  color: var(--color-text-100);
  border: 1px solid rgba(0, 0, 0, 0.03);
}

.dark .bubble-assistant {
  background-color: var(--color-bg-300);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.bubble-user {
  background-color: var(--color-primary-100);
  color: white;
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.chat {
  animation: slideUp 0.3s ease-out forwards;
}
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 多行文本截断 */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
