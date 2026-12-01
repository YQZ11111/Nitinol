<script setup lang="ts">
// ============================================================
// 预约向导：医院 → 科室 → 医生与时间（真实余量）→ 确认 → 完成
// ============================================================
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  MapPin, Clock, ChevronLeft, CheckCircle2, AlertTriangle, PartyPopper, Search, Phone
} from 'lucide-vue-next'
import { api } from '@/api/client'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/ui/toast'
import { SLOTS, addDays, toDateKey, formatCn, weekdayOf, nextDays, slotLabel as fmtSlot } from '@nitinol/shared'
import type { Hospital, DayAvailability, DoctorAvailability, Appointment, Patient } from '@nitinol/shared'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const step = ref(1)
const loading = ref(false)

// 数据
const hospitals = ref<Hospital[]>([])
const departments = ref<{ id: string; name: string; icon: string; note: string }[]>([])
const deptLocations = ref<Record<string, string>>({})
const days = ref<DayAvailability[]>([])
const doctors = ref<DoctorAvailability[]>([])
const patients = ref<Patient[]>([])

// 选择
const searchKey = ref('')
const selectedHospital = ref<Hospital | null>(null)
const selectedDept = ref<string>('')
const selectedDay = ref<string>('')
const selectedSlot = ref<'am' | 'pm'>('am')
const selectedDoctor = ref<DoctorAvailability | null>(null)
const selectedPatient = ref<Patient | null>(null)
const booked = ref<Appointment | null>(null)

const holidays = ref<{ id: string; name: string; from: string; to: string; period: string }[]>([])
const holidayOf = (date: string) => holidays.value.find((h) => date >= h.from && date <= h.to)

const filteredHospitals = computed(() => {
  const s = searchKey.value.trim()
  if (!s) return hospitals.value
  return hospitals.value.filter((h) => `${h.name}${h.shortName}${h.district}${h.type}${h.level}`.includes(s))
})

const hospitalDepts = computed(() => {
  if (!selectedHospital.value) return []
  const ids = selectedHospital.value.departments.filter((d) => d.deptId !== 'd11').map((d) => d.deptId)
  return departments.value.filter((d) => ids.includes(d.id)).map((d) => ({ ...d, location: selectedHospital.value!.departments.find((x) => x.deptId === d.id)?.location ?? '' }))
})

const loadDays = async (doctorId: string) => {
  loading.value = true
  try {
    const res = await api.doctorSchedule(doctorId, 14)
    days.value = res.days
  } finally {
    loading.value = false
  }
}

// 步骤 3：选日期+时段后拉医生
const loadDoctors = async () => {
  if (!selectedHospital.value || !selectedDay.value) return
  loading.value = true
  try {
    const res = await api.doctors({
      hospitalId: selectedHospital.value.id,
      deptId: selectedDept.value || undefined,
      date: selectedDay.value,
      slot: selectedSlot.value
    })
    doctors.value = (res.doctors as DoctorAvailability[]).filter((d) => 'available' in d)
  } finally {
    loading.value = false
  }
}

watch([selectedDay, selectedSlot], () => {
  selectedDoctor.value = null
  if (selectedDay.value) loadDoctors()
})

async function pickHospital(h: Hospital) {
  if (h.booking === 'external') {
    toast.warn(`${h.name} 未接入站内挂号，可先电话联系该院`)
    return
  }
  selectedHospital.value = h
  selectedDept.value = ''
  selectedDay.value = ''
  selectedDoctor.value = null
  step.value = 2
}

function pickDept(d: { id: string }) {
  selectedDept.value = d.id
  selectedDay.value = ''
  selectedDoctor.value = null
  step.value = 3
  loadDeptDays()
}

// 科室维度：聚合该科所有医生的每日可约（简化：展示 14 天日历，用第一个有号的医生的窗口）
async function loadDeptDays() {
  const today = new Date()
  days.value = nextDays(14).map((d) => ({
    date: d.date,
    weekday: d.weekday,
    weekdayIndex: d.weekdayIndex,
    label: d.label,
    isToday: d.isToday,
    isHoliday: false,
    am: true,
    pm: true,
    remainingAm: 0,
    remainingPm: 0
  }))
  // 用今日日期先加载一次医生列表占位
  selectedDay.value = toDateKey(addDays(today, 0))
}

function goDoctorList() {
  // 从科室选医生（跳过单独日期约束：按选中日期+时段查询）
  void 0
}

async function confirmBooking() {
  if (!selectedDoctor.value || !selectedDay.value || !selectedPatient.value) return
  if (!auth.isLoggedIn) {
    const q = new URLSearchParams({
      hospital: selectedHospital.value?.id ?? '',
      dept: selectedDept.value,
      doctor: selectedDoctor.value.id,
      date: selectedDay.value,
      slot: selectedSlot.value,
      redirect: '/appointment'
    })
    router.push(`/login?${q}`)
    return
  }
  loading.value = true
  try {
    const { appointment } = await api.book({
      hospitalId: selectedHospital.value!.id,
      deptId: selectedDept.value,
      doctorId: selectedDoctor.value.id,
      date: selectedDay.value,
      slot: selectedSlot.value,
      patientId: selectedPatient.value.id
    })
    booked.value = appointment
    step.value = 5
    await auth.refreshAll()
  } catch (err) {
    toast.error(err instanceof Error ? err.message : '预约失败')
  } finally {
    loading.value = false
  }
}

function startOver() {
  step.value = 1
  selectedHospital.value = null
  selectedDept.value = ''
  selectedDay.value = ''
  selectedDoctor.value = null
  booked.value = null
  router.replace({ path: '/appointment' })
}

const deptName = computed(() => departments.value.find((d) => d.id === selectedDept.value)?.name ?? '')

// 患者列表：本人 + 家庭成员
const patientOptions = computed<Patient[]>(() => {
  if (!auth.user) return []
  return [
    { id: 'self', name: auth.user.name || '本人', relation: '本人', gender: auth.user.gender, birthYear: auth.user.birthYear, phone: auth.user.phone },
    ...auth.members.map((m) => ({ id: m.id, name: m.name, relation: m.relation, gender: m.gender as Patient['gender'], birthYear: m.birthYear, phone: m.phone }))
  ]
})

// ---------- URL 参数预选 ----------
onMounted(async () => {
  loading.value = true
  try {
    const [hospRes, deptRes, holRes] = await Promise.all([api.hospitals(''), api.departments(), api.holidays()])
    hospitals.value = hospRes.hospitals
    departments.value = deptRes.departments
    holidays.value = holRes.holidays

    const q = route.query
    if (q.hospital) {
      const h = hospitals.value.find((x) => x.id === q.hospital)
      if (h) {
        selectedHospital.value = h
        step.value = 2
        if (q.dept) {
          selectedDept.value = String(q.dept)
          step.value = 3
          await loadDeptDays()
          if (q.date) selectedDay.value = String(q.date)
          if (q.slot === 'am' || q.slot === 'pm') selectedSlot.value = q.slot
        }
      }
    }
    if (auth.isLoggedIn && patientOptions.value.length) {
      selectedPatient.value = patientOptions.value[0]
    }
  } finally {
    loading.value = false
  }
})

// 登录状态变化后填充就诊人
watch(() => auth.user, () => {
  if (auth.isLoggedIn && !selectedPatient.value && patientOptions.value.length) {
    selectedPatient.value = patientOptions.value[0]
  }
})
</script>

<template>
  <div class="mx-auto max-w-5xl">
    <div class="mb-6">
      <h1 class="text-2xl font-bold md:text-3xl">预约挂号</h1>
      <p class="mt-1 text-sm text-ink-400">4 家医院接入站内挂号 · 余号与排队信息为演示数据</p>
    </div>

    <!-- 步骤条 -->
    <ol class="mb-8 flex items-center gap-2 text-sm">
      <li v-for="(label, i) in ['选择医院', '选择科室', '医生与时间', '确认预约', '完成']" :key="label" class="flex items-center gap-2">
        <span
          class="num flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors"
          :class="step > i + 1 ? 'bg-ok text-white' : step === i + 1 ? 'bg-brand-600 text-white' : 'bg-ink-100 text-ink-400 dark:bg-white/10'"
        >
          <CheckCircle2 v-if="step > i + 1" class="h-4 w-4" />
          <template v-else>{{ i + 1 }}</template>
        </span>
        <span :class="step >= i + 1 ? 'font-semibold text-ink-800 dark:text-ink-100' : 'text-ink-400'">{{ label }}</span>
        <ChevronLeft v-if="i < 4" class="h-4 w-4 rotate-180 text-ink-200" />
      </li>
    </ol>

    <!-- 节假日提示 -->
    <div v-if="holidays.length && step <= 3" class="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-brand-200 bg-brand-50/70 px-4 py-3 dark:border-brand-800 dark:bg-brand-900/25">
      <PartyPopper class="h-5 w-5 shrink-0 text-brand-600 dark:text-brand-300" />
      <div class="min-w-0 flex-1 text-sm">
        <span class="font-semibold">最近节假日：{{ holidays[0].name }}</span>
        <span class="ml-2 text-xs text-ink-400 num">{{ holidays[0].period }}</span>
        <span class="ml-2 text-xs text-ink-400">节假日期间普通门诊可能停诊</span>
      </div>
    </div>

    <!-- 步骤 1：医院 -->
    <div v-if="step === 1">
      <div class="relative mb-4 max-w-xs">
        <Search class="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-300" />
        <input v-model="searchKey" type="text" placeholder="搜索医院名称 / 城区 / 等级" class="input pl-9" />
      </div>
      <div class="grid gap-4 md:grid-cols-2">
        <div v-for="h in filteredHospitals" :key="h.id" class="card">
          <div class="p-5">
            <div class="flex items-start justify-between gap-2">
              <div>
                <h3 class="font-bold">{{ h.name }}</h3>
                <p class="mt-0.5 flex items-center gap-1 text-xs text-ink-400">
                  <MapPin class="h-3 w-3" />{{ h.address }} · 距你 <span class="num">{{ h.distanceKm }}</span> km
                </p>
              </div>
              <span class="badge badge-brand">{{ h.level }}</span>
            </div>
            <div class="mt-2 flex flex-wrap gap-1.5">
              <span class="badge badge-neutral">{{ h.type }}</span>
              <span v-for="t in h.tags.slice(0, 3)" :key="t" class="badge badge-neutral">{{ t }}</span>
            </div>
            <p class="mt-3 flex items-center gap-1.5 rounded-lg bg-ink-50 p-2.5 text-xs text-ink-500 dark:bg-white/5 dark:text-ink-300">
              <Clock class="h-3.5 w-3.5" />{{ h.openHours }}
            </p>
            <div class="mt-3 flex items-center justify-between">
              <a class="text-xs text-ink-400 hover:text-brand-600" :href="`tel:${h.hotline}`"><Phone class="inline h-3 w-3" /> {{ h.hotline }}</a>
              <button v-if="h.booking === 'internal'" class="btn btn-primary !py-1.5 text-sm" @click="pickHospital(h)">选择 →</button>
              <span v-else class="badge badge-warn">站外跳转</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 步骤 2：科室 -->
    <div v-else-if="step === 2 && selectedHospital">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-100 bg-card px-4 py-3 dark:border-white/8">
        <div>
          <p class="font-bold">{{ selectedHospital.name }}</p>
          <p class="text-xs text-ink-400">{{ selectedHospital.address }} · {{ selectedHospital.openHours }}</p>
        </div>
        <button class="btn btn-outline !py-1.5 text-xs" @click="step = 1">← 换一家</button>
      </div>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="d in hospitalDepts"
          :key="d.id"
          class="card cursor-pointer transition-all hover:-translate-y-0.5 hover:ring-2 hover:ring-brand-200 dark:hover:ring-brand-800"
          @click="pickDept(d)"
        >
          <div class="p-4">
            <h3 class="font-bold">{{ d.name }}</h3>
            <p class="mt-0.5 text-xs text-ink-400">{{ d.note }}</p>
            <p class="mt-1.5 text-xs text-brand-600 dark:text-brand-300">📍 {{ d.location }}</p>
          </div>
        </div>
        <div class="rounded-[var(--radius-card)] border-2 border-dashed border-red-200 bg-danger-soft/60 p-4 dark:border-red-500/30 dark:bg-danger/10">
          <h3 class="font-bold text-danger">🚑 急诊科</h3>
          <p class="mt-1 text-xs leading-relaxed text-ink-500 dark:text-ink-300">无需预约，24 小时开放。紧急情况请直接前往或拨打 120。</p>
        </div>
      </div>
    </div>

    <!-- 步骤 3：日期 / 时段 / 医生 -->
    <div v-else-if="step === 3 && selectedHospital">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-100 bg-card px-4 py-3 dark:border-white/8">
        <div>
          <p class="font-bold">{{ selectedHospital.name }} · {{ deptName }}</p>
          <p class="text-xs text-ink-400">{{ selectedHospital.departments.find((d) => d.deptId === selectedDept)?.location }}</p>
        </div>
        <button class="btn btn-outline !py-1.5 text-xs" @click="step = 2">← 换科室</button>
      </div>

      <!-- 日期条 -->
      <p class="mb-2 text-sm font-semibold text-ink-600 dark:text-ink-300">1. 选择日期（未来 14 天）</p>
      <div class="grid grid-cols-4 gap-2 sm:grid-cols-7">
        <button
          v-for="d in days"
          :key="d.date"
          class="btn flex-col !gap-0 rounded-xl py-2.5"
          :class="selectedDay === d.date ? 'btn-primary' : 'btn-outline'"
          @click="selectedDay = d.date; selectedSlot = 'am'"
        >
          <span class="num text-sm font-bold" :class="d.isToday ? 'text-amber-400' : ''">{{ d.label }}</span>
          <span class="text-[11px] opacity-80">{{ d.weekday }}</span>
          <span v-if="holidayOf(d.date)" class="badge badge-warn mt-0.5 !px-1.5 !text-[10px]">{{ holidayOf(d.date)!.name }}</span>
        </button>
      </div>

      <!-- 时段 -->
      <p class="mb-2 mt-5 text-sm font-semibold text-ink-600 dark:text-ink-300">2. 选择时段</p>
      <div class="flex gap-2">
        <button
          v-for="s in ['am', 'pm'] as const"
          :key="s"
          class="btn"
          :class="selectedSlot === s ? 'btn-primary' : 'btn-outline'"
          @click="selectedSlot = s"
        >
          {{ SLOTS[s].label }} {{ SLOTS[s].time }}
        </button>
      </div>

      <!-- 医生 -->
      <p class="mb-2 mt-5 text-sm font-semibold text-ink-600 dark:text-ink-300">
        3. 选择医生
        <span v-if="selectedDay" class="ml-1.5 text-xs font-normal text-ink-400 num">{{ selectedDay }}（{{ weekdayOf(selectedDay) }}）· {{ SLOTS[selectedSlot].label }}</span>
      </p>
      <div v-if="loading" class="grid gap-3 md:grid-cols-2">
        <div v-for="i in 2" :key="i" class="card h-28 animate-pulse bg-ink-100/60 dark:bg-white/5" />
      </div>
      <div v-else class="grid gap-3 md:grid-cols-2">
        <div
          v-for="doc in doctors"
          :key="doc.id"
          class="card transition-all"
          :class="selectedDoctor?.id === doc.id ? 'ring-2 ring-brand-400' : ''"
          :class2="''"
        >
          <div class="p-4" :class="!doc.available ? 'opacity-60' : ''">
            <div class="flex items-start justify-between gap-2">
              <div>
                <h3 class="font-bold">{{ doc.name }} <span class="ml-1 text-xs font-normal text-ink-400">{{ doc.title }}</span></h3>
                <p class="mt-0.5 text-xs text-ink-400">{{ doc.specialty }}</p>
              </div>
              <div class="text-right text-xs">
                <p class="font-semibold text-amber-500">★ <span class="num">{{ doc.rating }}</span> <span class="font-normal text-ink-300">({{ doc.reviewCount }})</span></p>
                <p class="text-ink-400 num">¥{{ doc.fee }}/次</p>
              </div>
            </div>
            <p class="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-400">{{ doc.intro }}</p>
            <div class="mt-2.5 flex items-center justify-between">
              <span class="text-xs" :class="doc.available ? 'text-ok' : 'text-ink-400'">
                {{ doc.available ? `余 ${doc.remaining} 个号` : doc.reason ?? '该时段无号' }}
              </span>
              <button
                class="btn !py-1.5 text-xs"
                :class="selectedDoctor?.id === doc.id ? 'btn-primary' : 'btn-outline'"
                :disabled="!doc.available"
                @click="selectedDoctor = doc"
              >
                {{ selectedDoctor?.id === doc.id ? '已选择 ✓' : '选择' }}
              </button>
            </div>
          </div>
        </div>
        <div v-if="doctors.length === 0" class="card p-6 text-center text-sm text-ink-400 md:col-span-2">
          该时段暂无可约医生，换一天或换个时段试试。
        </div>
      </div>

      <div class="mt-6 flex justify-end gap-2">
        <button class="btn btn-outline" @click="step = 2">上一步</button>
        <button class="btn btn-primary" :disabled="!selectedDoctor" @click="step = 4">下一步：确认预约</button>
      </div>
    </div>

    <!-- 步骤 4：确认 -->
    <div v-else-if="step === 4 && selectedDoctor && selectedHospital">
      <div class="card mx-auto max-w-2xl">
        <div class="p-6">
          <h3 class="font-bold">确认预约信息</h3>
          <dl class="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div class="rounded-xl bg-ink-50 p-3 dark:bg-white/5">
              <dt class="text-xs text-ink-400">医院 / 科室</dt>
              <dd class="mt-0.5 font-medium">{{ selectedHospital.name }} · {{ deptName }}</dd>
            </div>
            <div class="rounded-xl bg-ink-50 p-3 dark:bg-white/5">
              <dt class="text-xs text-ink-400">医生</dt>
              <dd class="mt-0.5 font-medium">{{ selectedDoctor.name }} {{ selectedDoctor.title }} · <span class="num">¥{{ selectedDoctor.fee }}</span></dd>
            </div>
            <div class="rounded-xl bg-ink-50 p-3 dark:bg-white/5">
              <dt class="text-xs text-ink-400">时间</dt>
              <dd class="mt-0.5 font-medium num">{{ selectedDay }}（{{ weekdayOf(selectedDay) }}）· {{ fmtSlot(selectedSlot) }}</dd>
            </div>
            <div class="rounded-xl bg-ink-50 p-3 dark:bg-white/5">
              <dt class="text-xs text-ink-400">就诊地点</dt>
              <dd class="mt-0.5 font-medium">{{ selectedHospital.address }}</dd>
            </div>
          </dl>

          <p class="mb-2 mt-6 text-sm font-semibold text-ink-600 dark:text-ink-300">选择就诊人</p>
          <div class="grid gap-2 sm:grid-cols-2">
            <label
              v-for="p in patientOptions"
              :key="p.id"
              class="flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 transition-colors"
              :class="selectedPatient?.id === p.id ? 'border-brand-400 bg-brand-50/60 dark:bg-brand-900/30' : 'border-ink-100 bg-card hover:border-brand-200 dark:border-white/10'"
            >
              <input type="radio" name="patient" class="accent-brand-600" :checked="selectedPatient?.id === p.id" @change="selectedPatient = p" />
              <div>
                <p class="text-sm font-semibold">{{ p.name }} <span class="ml-1 text-xs font-normal text-ink-400">{{ p.relation }}</span></p>
                <p class="text-xs text-ink-400 num">{{ p.phone ? p.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '' }}</p>
              </div>
            </label>
            <RouterLink
              v-if="auth.isLoggedIn"
              to="/profile?tab=members"
              class="flex items-center justify-center rounded-xl border-2 border-dashed border-ink-200 p-3 text-sm text-brand-500 hover:border-brand-400 dark:border-white/15"
            >
              ＋ 添加家庭成员
            </RouterLink>
          </div>

          <div v-if="!auth.isLoggedIn" class="mt-4 flex items-start gap-2 rounded-xl bg-warn-soft p-3 text-xs leading-relaxed text-warn dark:bg-amber-500/10 dark:text-amber-300">
            <AlertTriangle class="mt-0.5 h-4 w-4 shrink-0" />
            预约需要登录。点击「确认预约」后会先引导你登录（演示环境任意 11 位手机号 + 8 位以上密码）。
          </div>

          <div class="mt-6 flex justify-end gap-2">
            <button class="btn btn-outline" @click="step = 3">上一步</button>
            <button class="btn btn-primary" :disabled="!selectedPatient" @click="confirmBooking">
              {{ loading ? '预约中…' : '确认预约' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 步骤 5：完成 -->
    <div v-else-if="step === 5 && booked" class="card mx-auto max-w-2xl border-2 border-ok/40">
      <div class="p-8 text-center">
        <CheckCircle2 class="mx-auto h-14 w-14 text-ok" />
        <h3 class="mt-3 text-xl font-bold">预约成功！</h3>
        <p class="mt-1 text-sm text-ink-400">请按时到院，取号时报排队号即可（演示数据）</p>
        <div class="mx-auto mt-5 grid max-w-md grid-cols-3 gap-3">
          <div class="rounded-xl bg-brand-50 p-4 dark:bg-brand-900/30">
            <p class="text-xs text-ink-400">排队号</p>
            <p class="num mt-1 text-2xl font-bold text-brand-700 dark:text-brand-200">A{{ booked.queueNo }}</p>
          </div>
          <div class="rounded-xl bg-brand-50 p-4 dark:bg-brand-900/30">
            <p class="text-xs text-ink-400">预计等候</p>
            <p class="num mt-1 text-2xl font-bold text-brand-700 dark:text-brand-200">{{ booked.estimatedTime }}</p>
          </div>
          <div class="rounded-xl bg-brand-50 p-4 dark:bg-brand-900/30">
            <p class="text-xs text-ink-400">时段</p>
            <p class="mt-1 text-sm font-bold leading-8 text-brand-700 dark:text-brand-200">{{ booked.slot.slice(0, 2) === 'am' ? '上午' : '下午' }}</p>
          </div>
        </div>
        <div class="mx-auto mt-4 max-w-md rounded-xl bg-ink-50 p-4 text-left text-sm dark:bg-white/5">
          <p class="font-semibold">📋 {{ booked.hospitalName }} · {{ booked.deptName }}</p>
          <p class="mt-1 text-xs text-ink-500 dark:text-ink-300">{{ booked.doctorName }} · {{ booked.date }}（{{ booked.weekday }}）· {{ booked.slotLabel }}</p>
          <p class="mt-1 text-xs text-ink-500 dark:text-ink-300">就诊人：{{ booked.patient.name }}（{{ booked.patient.relation }}）· 挂号费 <span class="num">¥{{ booked.fee }}</span></p>
        </div>
        <p class="mt-3 text-xs text-ink-400">💡 建议提前 15 分钟到院；有就诊摘要的话，出示给医生更快。</p>
        <div class="mt-5 flex flex-wrap justify-center gap-2">
          <RouterLink to="/profile?tab=appointments" class="btn btn-outline">查看我的挂号</RouterLink>
          <RouterLink to="/chat" class="btn btn-primary">和涅缇诺说一声 →</RouterLink>
          <button class="btn btn-ghost" @click="startOver">再挂一个号</button>
        </div>
      </div>
    </div>
  </div>
</template>
