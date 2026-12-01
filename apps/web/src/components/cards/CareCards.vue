<script setup lang="ts">
// ============================================================
// 医疗类卡片：就诊摘要 / 紧急处置 / 心情晴雨表（问卷 + 结果）
// ============================================================
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { AlertTriangle, PhoneCall, ClipboardList, Ban, CloudSun, HeartHandshake } from 'lucide-vue-next'
import type { AgentCard, MoodQuestion, MoodResult } from '@nitinol/shared'
import { MOOD_LEVEL_META, scoreMood, HOTLINES } from '@nitinol/shared'
import { api } from '@/api/client'
import { toast } from '@/ui/toast'
import { useAuthStore } from '@/stores/auth'

const props = defineProps<{ card: AgentCard }>()
const emit = defineEmits<{ (e: 'ask', text: string): void }>()
const router = useRouter()
const auth = useAuthStore()

// ---------- 就诊摘要 ----------
const summary = computed(() => (props.card.type === 'visit_summary' ? props.card.data : null))
const savingSummary = ref(false)
async function saveSummaryToRecord() {
  if (!summary.value) return
  if (!auth.isLoggedIn) {
    router.push('/login?redirect=/chat')
    return
  }
  savingSummary.value = true
  try {
    const s = summary.value
    await api.addRecord({
      type: '门诊记录',
      title: s.title,
      hospital: '待就诊',
      dept: s.dept.name,
      summary: `症状：${s.symptoms}\n持续时间：${s.duration || '未记录'}\n自行用药：${s.meds || '未记录'}\n伴随情况：${s.accompanying || '未记录'}\n分级建议：${s.level.label}`,
      date: new Date().toISOString().slice(0, 10)
    })
    toast.ok('已存入病历本')
    await auth.refreshAll()
  } catch (err) {
    toast.error(err instanceof Error ? err.message : '保存失败')
  } finally {
    savingSummary.value = false
  }
}

// ---------- 紧急卡 ----------
const emergency = computed(() => (props.card.type === 'emergency' ? props.card : null))

// ---------- 心情问卷 ----------
const quiz = computed(() => (props.card.type === 'mood_quiz' ? props.card : null))
const answers = ref<Record<string, number>>({})
const submitting = ref(false)
const allAnswered = computed(() => quiz.value && quiz.value.questions.every((q) => answers.value[q.id] !== undefined))
const localResult = ref<MoodResult | null>(null)

async function submitMood() {
  if (!quiz.value || !allAnswered.value) return
  submitting.value = true
  try {
    const payload = quiz.value.questions.map((q) => ({ questionId: q.id, score: answers.value[q.id] ?? 0 }))
    if (auth.isLoggedIn) {
      await api.mood(payload)
      await auth.refreshAll()
    }
    const { score, level } = scoreMood(payload)
    localResult.value = {
      id: 'local',
      score,
      level,
      answers: payload,
      createdAt: Date.now()
    }
  } catch (err) {
    toast.error(err instanceof Error ? err.message : '提交失败')
  } finally {
    submitting.value = false
  }
}

const moodMeta = computed(() => (localResult.value ? MOOD_LEVEL_META[localResult.value.level] : null))
</script>

<template>
  <!-- 就诊摘要 -->
  <div v-if="summary" class="card overflow-hidden">
    <div class="flex items-center justify-between gap-2 border-b border-ink-100 px-4 py-3 dark:border-white/8">
      <div class="flex items-center gap-2 font-bold">
        <ClipboardList class="h-4.5 w-4.5 text-brand-600 dark:text-brand-300" />
        {{ summary.title }}
      </div>
      <span
        class="badge"
        :class="{
          'badge-danger': summary.level.key === 'red',
          'badge-warn': summary.level.key === 'yellow',
          'badge-ok': summary.level.key === 'green'
        }"
      >
        {{ summary.level.label }}
      </span>
    </div>
    <div class="space-y-2.5 p-4">
      <dl class="grid gap-2 text-sm sm:grid-cols-2">
        <div class="rounded-xl bg-ink-50 p-3 dark:bg-white/5">
          <dt class="text-xs text-ink-400">主要症状</dt>
          <dd class="mt-0.5">{{ summary.symptoms || '—' }}</dd>
        </div>
        <div class="rounded-xl bg-ink-50 p-3 dark:bg-white/5">
          <dt class="text-xs text-ink-400">持续时间</dt>
          <dd class="mt-0.5">{{ summary.duration || '未记录' }}</dd>
        </div>
        <div class="rounded-xl bg-ink-50 p-3 dark:bg-white/5">
          <dt class="text-xs text-ink-400">自行用药</dt>
          <dd class="mt-0.5">{{ summary.meds || '未记录' }}</dd>
        </div>
        <div class="rounded-xl bg-ink-50 p-3 dark:bg-white/5">
          <dt class="text-xs text-ink-400">伴随情况</dt>
          <dd class="mt-0.5">{{ summary.accompanying || '未记录' }}</dd>
        </div>
      </dl>
      <div class="flex items-center gap-2 rounded-xl bg-brand-50 p-3 text-sm dark:bg-brand-900/30">
        <span class="badge badge-brand">建议就诊</span>
        <span>{{ summary.dept.name }}</span>
      </div>
      <p class="text-sm leading-relaxed text-ink-600 dark:text-ink-300">💡 {{ summary.level.advice }}</p>
      <p v-if="summary.notesForDoctor?.length" class="text-xs text-ink-400">给医生：{{ summary.notesForDoctor.join('；') }}</p>
      <p class="text-[11px] text-ink-300 dark:text-ink-500">本摘要由涅缇诺根据你的描述自动生成，仅用于辅助医患沟通，不能替代医生诊断。</p>
      <div class="flex justify-end gap-2 pt-1">
        <button class="btn btn-outline" :disabled="savingSummary" @click="saveSummaryToRecord">
          {{ savingSummary ? '保存中…' : auth.isLoggedIn ? '存入病历本' : '登录后保存' }}
        </button>
        <button class="btn btn-primary" @click="emit('ask', `帮我预约${summary.dept.name}`)">去预约挂号</button>
      </div>
    </div>
  </div>

  <!-- 紧急处置 -->
  <div v-else-if="emergency" class="overflow-hidden rounded-[var(--radius-card)] border-2 border-red-200 bg-danger-soft dark:border-red-500/40 dark:bg-danger/10">
    <div class="flex items-center gap-2 border-b border-red-200/80 px-4 py-3 dark:border-red-500/20">
      <AlertTriangle class="h-5 w-5 shrink-0 text-danger" />
      <div>
        <p class="font-bold text-danger">🚨 {{ emergency.title }} · 请立即行动</p>
        <p class="text-xs text-red-500/80">指引已即时送达，无需等待 AI 回复</p>
      </div>
      <a :href="`tel:${emergency.hotline}`" class="btn ml-auto shrink-0 bg-danger text-white hover:bg-red-700">
        <PhoneCall class="h-4 w-4" /> {{ emergency.hotline }}
      </a>
    </div>
    <div class="space-y-3 p-4">
      <ol class="space-y-1.5 text-sm text-red-800 dark:text-red-200">
        <li v-for="(s, i) in emergency.steps" :key="i" class="flex gap-2">
          <span class="font-bold">{{ i + 1 }}.</span>{{ s }}
        </li>
      </ol>
      <div class="rounded-xl bg-white/70 p-3 dark:bg-white/5">
        <p class="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-300">
          <Ban class="h-3.5 w-3.5" /> 不要做
        </p>
        <div class="flex flex-wrap gap-1.5">
          <span v-for="d in emergency.donts" :key="d" class="badge badge-danger">{{ d }}</span>
        </div>
      </div>
      <div v-if="emergency.resources?.length" class="space-y-2">
        <p class="text-xs font-semibold text-red-600 dark:text-red-300">附近救治资源（演示）</p>
        <div v-for="r in emergency.resources" :key="r.name" class="flex items-center gap-2 rounded-xl bg-white/80 p-2.5 dark:bg-white/5">
          <span class="badge" :class="r.tag === '紧急' ? 'badge-danger' : 'badge-brand'">{{ r.tag }}</span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-semibold">{{ r.name }}</p>
            <p class="truncate text-xs text-ink-400">{{ r.note }}</p>
          </div>
          <a class="btn btn-primary shrink-0 !px-3 !py-1.5 text-xs" :href="`tel:${r.phone}`">{{ r.phone }}</a>
        </div>
      </div>
    </div>
  </div>

  <!-- 心情晴雨表：问卷 -->
  <div v-else-if="quiz" class="card overflow-hidden">
    <div class="flex items-center gap-2 border-b border-ink-100 px-4 py-3 dark:border-white/8">
      <CloudSun class="h-4.5 w-4.5 text-brand-600 dark:text-brand-300" />
      <p class="font-bold">心情晴雨表 · 4 个小问题</p>
      <span class="badge badge-neutral ml-auto">凭第一感觉选就好</span>
    </div>
    <div class="space-y-4 p-4">
      <div v-for="(q, qi) in quiz.questions as MoodQuestion[]" :key="q.id" class="space-y-2">
        <p class="text-sm leading-relaxed">
          <span class="num mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700 dark:bg-brand-900/60 dark:text-brand-200">{{ qi + 1 }}</span>
          {{ q.text }}
        </p>
        <div class="grid gap-2 sm:grid-cols-2">
          <button
            v-for="o in q.options"
            :key="o.label"
            class="btn btn-outline justify-start font-normal"
            :class="answers[q.id] === o.score ? '!border-brand-400 !bg-brand-50 !text-brand-700 dark:!bg-brand-900/40 dark:!text-brand-200' : ''"
            @click="answers[q.id] = o.score"
          >
            {{ o.label }}
          </button>
        </div>
      </div>
      <button class="btn btn-primary w-full" :disabled="!allAnswered || submitting" @click="submitMood">
        {{ submitting ? '计算中…' : allAnswered ? '查看结果' : '答完 4 题查看结果' }}
      </button>
      <p v-if="auth.isLoggedIn" class="text-center text-[11px] text-ink-300">结果会存入你的健康档案（仅本地演示数据）</p>
    </div>
  </div>

  <!-- 心情结果 -->
  <div v-else-if="card.type === 'mood_result' || localResult" class="card overflow-hidden">
    <div class="flex items-center gap-3 border-b border-ink-100 px-4 py-3 dark:border-white/8">
      <span class="text-3xl">{{ { sunny: '☀️', cloudy: '⛅', rainy: '🌧️' }[(localResult ?? (card as { data: MoodResult }).data).level] }}</span>
      <div>
        <p class="text-xs text-ink-400">心情晴雨表 · 今日天气</p>
        <p class="text-lg font-bold">
          {{ moodMeta?.name ?? { sunny: '晴', cloudy: '多云', rainy: '有雨' }[(localResult ?? (card as { data: MoodResult }).data).level] }} ·
          <span class="num">{{ (localResult ?? (card as { data: MoodResult }).data).score }} / 12</span>
        </p>
      </div>
    </div>
    <div class="space-y-3 p-4">
      <p class="text-sm leading-relaxed text-ink-600 dark:text-ink-300">{{ moodMeta?.headline }}</p>
      <ul class="space-y-1.5 text-sm">
        <li v-for="(a, i) in moodMeta?.advice ?? []" :key="i" class="flex gap-2">
          <HeartHandshake class="h-4 w-4 shrink-0 text-brand-500" />{{ a }}
        </li>
      </ul>
      <p class="text-[11px] text-ink-300 dark:text-ink-500">
        我是你的 AI 伙伴，不是执业医师或心理咨询师；问卷结果仅供自我参考。需要倾诉时可拨打 {{ HOTLINES.mentalHealth }}。
      </p>
      <div class="flex justify-end gap-2">
        <button class="btn btn-outline" @click="emit('ask', '预约心理科')">预约心理科</button>
        <a class="btn btn-secondary" :href="`tel:${HOTLINES.mentalHealth}`">热线 {{ HOTLINES.mentalHealth }}</a>
      </div>
    </div>
  </div>
</template>
