<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  MessageCircleHeart, CalendarPlus, ClipboardList, Stethoscope, Sparkles,
  MapPin, ArrowRight, Worm, HeartPulse, Baby, PhoneCall
} from 'lucide-vue-next'
import { api } from '@/api/client'
import { EMERGENCY_GUIDES } from '@nitinol/shared'
import type { Hospital } from '@nitinol/shared'

const router = useRouter()
const searchKey = ref('')
const hospitals = ref<Hospital[]>([])

onMounted(async () => {
  try {
    const res = await api.hospitals('')
    hospitals.value = res.hospitals.filter((h) => h.booking === 'internal').slice(0, 3)
  } catch {
    /* 空态兜底 */
  }
})

const filtered = computed(() => {
  const s = searchKey.value.trim()
  if (!s) return hospitals.value
  return hospitals.value.filter((h) => `${h.name}${h.shortName}${h.district}`.includes(s))
})

const GUIDE_ICONS: Record<string, typeof Worm> = { snake: Worm, seizure: HeartPulse, chest: HeartPulse, swallow: Baby }

const features = [
  {
    icon: MessageCircleHeart,
    title: '一句话问诊',
    desc: '排班、公告、怎么挂号——像问朋友一样问涅缇诺，不用再打十几个电话。',
    to: '/chat',
    cta: '去问一句'
  },
  {
    icon: ClipboardList,
    title: '就诊摘要卡',
    desc: '把你的症状和用药整理成一张卡片，医生一眼看懂；存进病历本，随时出示。',
    to: '/chat?ask=说说我的症状',
    cta: '整理一份'
  },
  {
    icon: CalendarPlus,
    title: '轻松挂上号',
    desc: '选医院、选医生、点确认。还剩多少号、几点叫到，一目了然。',
    to: '/appointment',
    cta: '现在预约'
  },
  {
    icon: Stethoscope,
    title: '蛇伤急救',
    desc: '被蛇咬最怕乱处理。先照指引制动，拍张照片记住蛇的样子，涅缇诺帮你整理好交给医生。',
    to: '/chat?ask=我被蛇咬了怎么办',
    cta: '急救指引'
  },
  {
    icon: Sparkles,
    title: '心情晴雨表',
    desc: '四个小问题，看看最近的状态。想随便聊聊也行，涅缇诺一直都在。',
    to: '/chat?ask=最近心情不太好',
    cta: '聊聊心情'
  }
]

function ask(text: string) {
  router.push(`/chat?ask=${encodeURIComponent(text)}`)
}
</script>

<template>
  <div class="-mx-4 -mt-6 md:-mx-4">
    <!-- Hero -->
    <section class="hero-mesh relative overflow-hidden rounded-b-[28px] text-white">
      <div class="mx-auto max-w-7xl px-4 py-16 md:py-24">
        <div class="max-w-2xl">
          <div class="badge mb-4 border-white/25 bg-white/10 font-normal tracking-wide">
            Ni-Ti-Nol · 一种被弯折多少次，都会恢复原状的记忆金属
          </div>
          <h1 class="text-3xl font-bold leading-tight md:text-5xl">
            <span class="inline-block">初到异地就病了、不会挂号，</span>
            <span class="inline-block">深夜慌张……涅缇诺都在你身边。</span>
          </h1>
          <p class="mt-4 max-w-xl text-base leading-relaxed text-brand-100 md:text-lg">
            查排班、看公告，把症状整理成医生看得懂的摘要，再陪你把号挂好。<br class="hidden md:block" />
            为异地打拼的人、长辈和孩子而做。
          </p>
          <div class="mt-8 flex flex-wrap gap-3">
            <RouterLink to="/chat" class="btn h-11 border-0 bg-white px-6 text-brand-800 shadow-[var(--shadow-pop)] hover:bg-brand-50">
              💬 去问问涅缇诺
            </RouterLink>
            <RouterLink to="/appointment" class="btn h-11 border border-white/35 bg-white/10 px-6 text-white hover:bg-white/20">
              📅 预约挂号
            </RouterLink>
          </div>
          <div class="mt-10 flex flex-wrap items-baseline gap-x-12 gap-y-5">
            <span class="inline-flex items-baseline gap-1.5">
              <span class="num text-3xl font-bold leading-none">6</span>
              <span class="whitespace-nowrap text-xs font-semibold text-brand-200">家医院 *</span>
            </span>
            <span class="inline-flex items-baseline gap-1.5">
              <span class="num text-3xl font-bold leading-none">46</span>
              <span class="whitespace-nowrap text-xs font-semibold text-brand-200">位医生</span>
            </span>
            <span class="inline-flex items-baseline gap-1.5">
              <span class="num text-3xl font-bold leading-none">14</span>
              <span class="whitespace-nowrap text-xs font-semibold text-brand-200">天可约</span>
            </span>
            <span class="inline-flex items-baseline gap-1.5">
              <span class="num text-3xl font-bold leading-none">24</span>
              <span class="whitespace-nowrap text-xs font-semibold text-brand-200">小时陪伴</span>
            </span>
          </div>
          <p class="mt-4 text-xs text-brand-200/70">* 演示数据 · 站内医院与医生均为虚构</p>
        </div>
      </div>
    </section>

    <!-- 核心能力 -->
    <section class="mx-auto max-w-7xl px-4 py-14">
      <div class="text-center">
        <h2 class="text-2xl font-bold md:text-3xl">涅缇诺能帮你做什么</h2>
        <p class="mt-2 text-sm text-ink-400">从慌张到安心，一共五步</p>
      </div>
      <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div v-for="f in features" :key="f.title" class="card transition-transform hover:-translate-y-1">
          <div class="p-5">
            <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/50 dark:text-brand-300">
              <component :is="f.icon" class="h-5 w-5" />
            </span>
            <h3 class="mt-3 font-bold">{{ f.title }}</h3>
            <p class="mt-1.5 text-sm leading-relaxed text-ink-400">{{ f.desc }}</p>
            <button class="btn btn-ghost mt-3 !px-2 text-sm text-brand-600 dark:text-brand-300" @click="router.push(f.to)">
              {{ f.cta }} <ArrowRight class="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 医院信息网 -->
    <section class="bg-ink-50/70 py-14 dark:bg-white/[0.03]">
      <div class="mx-auto max-w-7xl px-4">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 class="text-2xl font-bold md:text-3xl">医院信息，一站查清</h2>
            <p class="mt-2 text-sm text-ink-400">节假日排班、停诊公告、号源余量——不用再挨个打电话</p>
          </div>
          <div class="flex gap-2">
            <input v-model="searchKey" type="text" placeholder="搜索医院名称 / 城区" class="input w-56" />
            <button class="btn btn-primary" @click="router.push('/appointment')">全部医院</button>
          </div>
        </div>

        <div class="mt-6 grid gap-4 md:grid-cols-3">
          <div v-for="h in filtered" :key="h.id" class="card">
            <div class="p-5">
              <div class="flex items-start justify-between gap-2">
                <h3 class="font-bold">{{ h.name }}</h3>
                <span class="badge badge-brand">{{ h.level }}</span>
              </div>
              <p class="mt-1 flex items-center gap-1 text-xs text-ink-400">
                <MapPin class="h-3 w-3" />{{ h.address }} · 距你 <span class="num">{{ h.distanceKm }}</span> km
              </p>
              <div class="mt-2 flex flex-wrap gap-1.5">
                <span v-for="t in h.tags.slice(0, 3)" :key="t" class="badge badge-neutral">{{ t }}</span>
              </div>
              <p class="mt-3 rounded-lg bg-ink-50 p-2.5 text-xs leading-relaxed text-ink-500 dark:bg-white/5 dark:text-ink-300">
                {{ h.openHours }}
              </p>
              <div class="mt-3 flex justify-end gap-2">
                <button class="btn btn-outline !py-1.5 text-xs" @click="ask(`${h.name} 最近有什么公告`)">问公告</button>
                <button class="btn btn-primary !py-1.5 text-xs" @click="router.push('/appointment?hospital=' + h.id)">去挂号</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 急救指南 -->
    <section class="mx-auto max-w-7xl px-4 py-14">
      <div class="text-center">
        <h2 class="text-2xl font-bold md:text-3xl">紧急时刻，先别慌</h2>
        <p class="mt-2 text-sm text-ink-400">点开就是处理步骤，不用等任何人回复</p>
      </div>
      <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="g in EMERGENCY_GUIDES"
          :key="g.id"
          class="card cursor-pointer border-2 border-red-100 transition-all hover:-translate-y-1 hover:border-red-300 dark:border-red-500/20 dark:hover:border-red-500/40"
          @click="ask(g.ask)"
        >
          <div class="p-5">
            <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-danger-soft text-danger dark:bg-danger/15">
              <component :is="GUIDE_ICONS[g.id]" class="h-5 w-5" />
            </span>
            <h3 class="mt-3 font-bold text-danger">{{ g.title }}</h3>
            <p class="mt-1.5 text-sm leading-relaxed text-ink-400">{{ g.desc }}</p>
            <p class="mt-2 flex items-center gap-1 text-xs font-medium text-brand-600 dark:text-brand-300">
              立即获取指导 <ArrowRight class="h-3.5 w-3.5" />
            </p>
          </div>
        </div>
      </div>
      <p class="mt-4 text-center text-xs text-ink-300">
        🚑 危及生命的情况请直接拨打
        <a href="tel:120" class="font-bold text-danger"><PhoneCall class="inline h-3.5 w-3.5" /> 120</a>
        ，不要等待 AI 回复。
      </p>
    </section>

    <!-- 心理关怀 CTA -->
    <section class="mx-auto max-w-7xl px-4 pb-16">
      <div class="card flex flex-wrap items-center justify-between gap-6 bg-gradient-to-br from-brand-600 to-brand-400 p-8 text-white">
        <div class="max-w-xl">
          <h2 class="text-2xl font-bold">今天心情怎么样？🌿</h2>
          <p class="mt-2 text-sm leading-relaxed text-brand-100">
            情绪也会被弯折，但弯折不等于坏掉。一份 4 小题的「心情晴雨表」，或者一场不着急解决什么的闲聊——涅缇诺都在。
          </p>
        </div>
        <button class="btn h-11 border-0 bg-white px-6 text-brand-800 hover:bg-brand-50" @click="ask('最近心情不太好')">
          和涅缇诺聊聊 →
        </button>
      </div>
    </section>
  </div>
</template>
