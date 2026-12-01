<script setup lang="ts">
// ============================================================
// 目录与个人数据卡片：医院 / 医生排班 / 公告 / 节假日 / 链接 /
// 我的挂号 / 病历 / 健康趋势 / 家庭成员 / 登录引导
// ============================================================
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  MapPin, Phone, Star, CalendarDays, Megaphone, ArrowRight, Stethoscope,
  CalendarCheck, BookOpen, TrendingUp, Users, LogIn
} from 'lucide-vue-next'
import type { AgentCard } from '@nitinol/shared'
import { RECORD_SOURCE_LABEL } from '@nitinol/shared'

const props = defineProps<{ card: AgentCard }>()
const emit = defineEmits<{ (e: 'ask', text: string): void }>()
const router = useRouter()

function go(to: string) {
  router.push(to)
}

const hospitals = computed(() => (props.card.type === 'hospitals' ? props.card : null))
const doctors = computed(() => (props.card.type === 'doctors' ? props.card : null))
const announcements = computed(() => (props.card.type === 'announcements' ? props.card : null))
const holiday = computed(() => (props.card.type === 'holiday' ? props.card : null))
const links = computed(() => (props.card.type === 'links' ? props.card : null))
const appts = computed(() => (props.card.type === 'appointments' ? props.card : null))
const records = computed(() => (props.card.type === 'records' ? props.card : null))
const trends = computed(() => (props.card.type === 'health_trends' ? props.card : null))
const members = computed(() => (props.card.type === 'members' ? props.card : null))
const loginPrompt = computed(() => (props.card.type === 'login_prompt' ? props.card : null))
</script>

<template>
  <!-- 医院卡 -->
  <div v-if="hospitals" class="w-full space-y-2.5">
    <div v-for="h in hospitals.items" :key="h.id" class="card p-4">
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <p class="font-bold">{{ h.name }}</p>
          <p class="mt-0.5 flex items-center gap-1 text-xs text-ink-400">
            <MapPin class="h-3 w-3" />{{ h.address }} · 距你 <span class="num">{{ h.distanceKm }}</span> km
          </p>
        </div>
        <span class="badge badge-brand shrink-0">{{ h.level }}</span>
      </div>
      <div class="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
        <span class="badge badge-neutral">{{ h.type }}</span>
        <span v-for="t in h.tags.slice(0, 3)" :key="t" class="badge badge-neutral">{{ t }}</span>
        <span class="badge ml-auto" :class="h.booking === 'internal' ? 'badge-ok' : 'badge-warn'">
          {{ h.booking === 'internal' ? '站内可挂号' : '站外跳转' }}
        </span>
      </div>
      <p class="mt-2 rounded-lg bg-ink-50 p-2.5 text-xs leading-relaxed text-ink-500 dark:bg-white/5 dark:text-ink-300">{{ h.openHours }}</p>
      <div class="mt-2.5 flex justify-end gap-2">
        <button class="btn btn-outline !py-1.5 text-xs" @click="emit('ask', `${h.name} 最近有什么公告`)">查公告</button>
        <button v-if="h.booking === 'internal'" class="btn btn-primary !py-1.5 text-xs" @click="go(`/appointment?hospital=${h.id}`)">去挂号</button>
        <a v-else class="btn btn-outline !py-1.5 text-xs" :href="`tel:${h.hotline}`"><Phone class="h-3.5 w-3.5" />电话</a>
      </div>
    </div>
  </div>

  <!-- 医生卡 -->
  <div v-else-if="doctors" class="w-full space-y-2.5">
    <div v-for="d in doctors.items" :key="d.id" class="card p-4">
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <p class="font-bold">
            {{ d.name }} <span class="ml-1 text-xs font-normal text-ink-400">{{ d.title }}</span>
          </p>
          <p class="mt-0.5 truncate text-xs text-ink-400">{{ d.hospitalName }} · {{ d.deptName }} · {{ d.specialty }}</p>
        </div>
        <div class="shrink-0 text-right text-xs">
          <p class="font-semibold text-amber-500"><Star class="mr-0.5 inline h-3 w-3 fill-amber-400 text-amber-400" /><span class="num">{{ d.rating }}</span></p>
          <p class="text-ink-400 num">¥{{ d.fee }}/次</p>
        </div>
      </div>
      <p class="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-400">{{ d.intro }}</p>
      <!-- 近期窗口 -->
      <div v-if="d.window?.length" class="mt-2.5 grid grid-cols-7 gap-1 text-center text-[11px]">
        <div
          v-for="w in d.window.slice(0, 7)"
          :key="w.date"
          class="rounded-lg py-1.5"
          :class="w.am || w.pm ? 'bg-brand-50 dark:bg-brand-900/30' : 'bg-ink-50 opacity-60 dark:bg-white/5'"
        >
          <p class="text-ink-500 dark:text-ink-300">{{ w.label.slice(w.label.indexOf('月') + 1) }}</p>
          <p class="mt-0.5 flex justify-center gap-0.5">
            <span class="inline-block h-1.5 w-1.5 rounded-full" :class="w.am ? 'bg-brand-500' : 'bg-ink-200 dark:bg-ink-700'" />
            <span class="inline-block h-1.5 w-1.5 rounded-full" :class="w.pm ? 'bg-brand-300' : 'bg-ink-200 dark:bg-ink-700'" />
          </p>
        </div>
      </div>
      <div class="mt-2.5 flex items-center justify-between">
        <span class="text-xs" :class="d.available ? 'text-ok' : 'text-ink-400'">
          {{ d.available ? `可约 · 余 ${d.remaining} 个号` : d.reason ?? '暂无号源' }}
        </span>
        <button class="btn btn-primary !py-1.5 text-xs" :disabled="!d.available" @click="go(`/appointment?hospital=${d.hospitalId}&dept=${d.deptId}&doctor=${d.id}`)">
          去预约 <ArrowRight class="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  </div>

  <!-- 公告卡 -->
  <div v-else-if="announcements" class="w-full space-y-2.5">
    <div v-for="a in announcements.items" :key="a.id" class="card p-4">
      <div class="flex items-center gap-2">
        <span class="badge" :class="a.tag === '停诊' ? 'badge-danger' : a.tag === '装修' ? 'badge-warn' : 'badge-brand'">{{ a.tag }}</span>
        <span class="text-xs text-ink-400">{{ a.hospitalName }} · {{ a.date }}</span>
      </div>
      <p class="mt-1.5 font-semibold">{{ a.title }}</p>
      <p class="mt-1 text-sm leading-relaxed text-ink-500 dark:text-ink-300">{{ a.content }}</p>
    </div>
  </div>

  <!-- 节假日卡 -->
  <div v-else-if="holiday" class="card p-4">
    <div class="flex items-center gap-2 font-bold">
      <CalendarDays class="h-4.5 w-4.5 text-brand-600 dark:text-brand-300" /> 节假日门诊安排
    </div>
    <div class="mt-2 space-y-2">
      <div v-for="h in holiday.holidays" :key="h.id" class="rounded-xl bg-brand-50 p-3 text-sm dark:bg-brand-900/30">
        <p class="font-semibold text-brand-700 dark:text-brand-200">🎉 {{ h.name }}</p>
        <p class="text-xs text-ink-400 num">{{ h.period }}</p>
      </div>
    </div>
    <p v-if="holiday.rule" class="mt-2.5 text-sm leading-relaxed text-ink-500 dark:text-ink-300">{{ holiday.rule }}</p>
    <p class="mt-2 text-xs text-ink-300">节假日为示例日期，具体安排以国务院通知与院内公告为准。</p>
  </div>

  <!-- 链接卡 -->
  <div v-else-if="links" class="w-full space-y-2">
    <button
      v-for="l in links.items"
      :key="l.label"
      class="btn btn-secondary w-full justify-between"
      @click="go(l.to)"
    >
      <span>{{ l.label }}<span v-if="l.hint" class="ml-1.5 text-xs font-normal opacity-70">{{ l.hint }}</span></span>
      <ArrowRight class="h-4 w-4" />
    </button>
  </div>

  <!-- 我的挂号卡 -->
  <div v-else-if="appts" class="w-full space-y-2.5">
    <p v-if="appts.items.length === 0" class="rounded-xl bg-ink-50 p-4 text-center text-sm text-ink-400 dark:bg-white/5">还没有挂号记录</p>
    <div v-for="a in appts.items" :key="a.id" class="card p-4">
      <div class="flex items-center justify-between gap-2">
        <p class="font-semibold">{{ a.hospitalName }} · {{ a.deptName }}</p>
        <span class="badge" :class="a.status === 'booked' ? 'badge-ok' : 'badge-neutral'">{{ a.status === 'booked' ? '已预约' : '已取消' }}</span>
      </div>
      <p class="mt-1 text-xs text-ink-400">{{ a.doctorName }} {{ a.doctorTitle }} · {{ a.date }} {{ a.weekday }} · {{ a.slotLabel }} · 就诊人 {{ a.patient.name }}</p>
      <div v-if="a.status === 'booked'" class="mt-2 flex items-center gap-3 text-sm">
        <span class="badge badge-brand">排队号 A<span class="num">{{ a.queueNo }}</span></span>
        <span class="text-xs text-ink-400">预计叫号 <span class="num">{{ a.estimatedTime }}</span></span>
        <button class="btn btn-ghost ml-auto !py-1 text-xs text-danger dark:text-red-300" @click="emit('ask', `帮我取消 ${a.date} ${a.hospitalName} 的挂号`)">取消预约</button>
      </div>
    </div>
  </div>

  <!-- 病历卡 -->
  <div v-else-if="records" class="w-full space-y-2.5">
    <div v-for="r in records.items" :key="r.id" class="card p-4">
      <div class="flex items-center gap-2">
        <span class="badge badge-brand">{{ RECORD_SOURCE_LABEL[r.source] ?? r.source }}</span>
        <span class="badge badge-neutral">{{ r.type }}</span>
        <span class="ml-auto text-xs text-ink-300 num">{{ r.date }}</span>
      </div>
      <p class="mt-1.5 font-semibold"><BookOpen class="mr-1 inline h-4 w-4 text-brand-500" />{{ r.title }}</p>
      <p v-if="r.hospital || r.dept" class="text-xs text-ink-400">{{ [r.hospital, r.dept].filter(Boolean).join(' · ') }}</p>
      <p class="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-500 dark:text-ink-300">{{ r.summary }}</p>
    </div>
  </div>

  <!-- 健康趋势卡 -->
  <div v-else-if="trends" class="card p-4">
    <p class="flex items-center gap-2 font-bold"><TrendingUp class="h-4.5 w-4.5 text-brand-600 dark:text-brand-300" /> 健康趋势</p>
    <p class="mt-1.5 text-sm text-ink-500 dark:text-ink-300">{{ trends.summary }}</p>
    <p class="mt-1 text-xs text-ink-300">详细图表在「个人中心 → 健康趋势」。</p>
    <div class="mt-2 flex justify-end">
      <button class="btn btn-outline !py-1.5 text-xs" @click="go('/profile?tab=health')">查看趋势图</button>
    </div>
  </div>

  <!-- 家庭成员卡 -->
  <div v-else-if="members" class="w-full space-y-2.5">
    <div v-for="m in members.items" :key="m.id" class="card flex items-center gap-3 p-3.5">
      <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 font-bold text-brand-700 dark:bg-brand-900/50 dark:text-brand-200">{{ m.name.slice(0, 1) }}</span>
      <div class="min-w-0 flex-1">
        <p class="font-semibold">{{ m.name }} <span class="ml-1 text-xs font-normal text-ink-400">{{ m.relation }}</span></p>
        <p class="text-xs text-ink-400">{{ m.gender }} · {{ m.birthYear || '未填出生年份' }}</p>
      </div>
      <Users class="h-4 w-4 text-ink-300" />
    </div>
  </div>

  <!-- 登录引导卡 -->
  <div v-else-if="loginPrompt" class="card flex items-center gap-3 border border-brand-200 bg-brand-50/60 p-4 dark:border-brand-800 dark:bg-brand-900/30">
    <LogIn class="h-5 w-5 shrink-0 text-brand-600 dark:text-brand-300" />
    <div class="min-w-0 flex-1 text-sm">{{ loginPrompt.reason }}，登录后涅缇诺才能帮你办理。</div>
    <button class="btn btn-primary shrink-0 !py-1.5 text-xs" @click="go('/login?redirect=/chat')">去登录</button>
  </div>

  <!-- 兜底：未知卡片类型 -->
  <div v-else class="card p-4 text-sm text-ink-400">
    <Stethoscope class="mr-1.5 inline h-4 w-4" />收到一条不太认识的消息卡片（{{ (props.card as { type: string }).type }}）
  </div>
</template>
