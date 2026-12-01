<script setup lang="ts">
// ============================================================
// 个人中心：概览 / 我的挂号 / 病历本 / 健康趋势(ECharts) / 家庭成员 / 设置
// ============================================================
import { ref, computed, watch, onMounted, defineAsyncComponent } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  LogOut, CalendarCheck, BookOpen, TrendingUp, Users, Settings2, Home,
  Plus, Trash2, Pencil, ShieldCheck
} from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { api } from '@/api/client'
import { toast } from '@/ui/toast'
import { RECORD_SOURCE_LABEL } from '@nitinol/shared'

// ECharts 较大，按需异步加载
const HealthChart = defineAsyncComponent(() => import('@/components/HealthChart.vue'))

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const tab = ref('overview')
const tabs = [
  { key: 'overview', label: '概览', icon: Home },
  { key: 'appointments', label: '我的挂号', icon: CalendarCheck },
  { key: 'records', label: '病历本', icon: BookOpen },
  { key: 'health', label: '健康趋势', icon: TrendingUp },
  { key: 'members', label: '家庭成员', icon: Users },
  { key: 'settings', label: '账号与隐私', icon: Settings2 }
]

watch(
  () => route.query.tab,
  (t) => {
    if (t && tabs.some((x) => x.key === t)) tab.value = String(t)
  },
  { immediate: true }
)

const maskedPhone = computed(() => (auth.user?.phone ?? '').replace(/(\d{3})\d{4}(\d{4})/, '$1 **** $2'))
const upcoming = computed(() => auth.appointments.filter((a) => a.status === 'booked'))

// ---------- 健康录入 ----------
const healthForm = ref({ date: new Date().toISOString().slice(0, 10), weight: '', systolic: '', diastolic: '', heartRate: '' })

async function addHealthPoint() {
  const f = healthForm.value
  if (![f.weight, f.systolic, f.diastolic, f.heartRate].some((v) => v !== '')) {
    toast.warn('至少填写一项数据')
    return
  }
  try {
    await api.addHealth({
      date: f.date,
      weight: f.weight === '' ? null : Number(f.weight),
      systolic: f.systolic === '' ? null : Number(f.systolic),
      diastolic: f.diastolic === '' ? null : Number(f.diastolic),
      heartRate: f.heartRate === '' ? null : Number(f.heartRate)
    })
    toast.ok('已保存')
    healthForm.value = { ...f, weight: '', systolic: '', diastolic: '', heartRate: '' }
    await auth.refreshAll()
  } catch (err) {
    toast.error(err instanceof Error ? err.message : '保存失败')
  }
}

const sortedHealth = computed(() => [...auth.health].sort((a, b) => (a.date < b.date ? -1 : 1)))
const weightSeries = computed(() => [{ name: '体重', data: sortedHealth.value.filter((p) => p.weight != null).map((p) => [p.date, p.weight ?? 0]) as [string, number][] }])
const bpSeries = computed(() => [
  { name: '收缩压', data: sortedHealth.value.filter((p) => p.systolic != null).map((p) => [p.date, p.systolic ?? 0]) as [string, number][] },
  { name: '舒张压', data: sortedHealth.value.filter((p) => p.diastolic != null).map((p) => [p.date, p.diastolic ?? 0]) as [string, number][] }
])
const hrSeries = computed(() => [{ name: '心率', data: sortedHealth.value.filter((p) => p.heartRate != null).map((p) => [p.date, p.heartRate ?? 0]) as [string, number][] }])

// ---------- 病历本 ----------
const recordModal = ref(false)
const recordForm = ref({ title: '', type: '门诊记录', hospital: '', summary: '', date: new Date().toISOString().slice(0, 10) })

async function addRecord() {
  if (!recordForm.value.title.trim()) return
  try {
    await api.addRecord({ ...recordForm.value, title: recordForm.value.title.trim() })
    recordModal.value = false
    toast.ok('已存入病历本')
    await auth.refreshAll()
  } catch (err) {
    toast.error(err instanceof Error ? err.message : '保存失败')
  }
}

async function removeRecord(id: string) {
  await api.removeRecord(id)
  await auth.refreshAll()
}

// ---------- 家庭成员 ----------
const memberModal = ref(false)
const memberForm = ref({ name: '', relation: '配偶', gender: '', birthYear: '', phone: '' })

async function addMember() {
  if (!memberForm.value.name.trim()) return
  try {
    await api.addMember({
      name: memberForm.value.name.trim(),
      relation: memberForm.value.relation,
      gender: memberForm.value.gender || undefined,
      birthYear: memberForm.value.birthYear || undefined,
      phone: memberForm.value.phone || undefined
    })
    memberModal.value = false
    toast.ok('已添加家庭成员')
    await auth.refreshAll()
  } catch (err) {
    toast.error(err instanceof Error ? err.message : '添加失败')
  }
}

async function removeMember(id: string) {
  await api.removeMember(id)
  await auth.refreshAll()
}

// ---------- 挂号 / 设置 ----------
async function cancelAppt(id: string) {
  try {
    await api.cancelAppointment(id)
    toast.ok('已取消')
    await auth.refreshAll()
  } catch (err) {
    toast.error(err instanceof Error ? err.message : '取消失败')
  }
}

const settings = ref({ notify: true, hospitalImport: true })

async function logout() {
  await auth.logout()
  router.push('/')
}

onMounted(() => {
  if (!auth.loaded) auth.fetchMe()
})
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <!-- 头部 -->
    <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-4">
        <span class="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-brand-400 text-2xl font-bold text-white shadow-[var(--shadow-soft)]">
          {{ auth.displayName.slice(0, 1) }}
        </span>
        <div>
          <h1 class="text-2xl font-bold">{{ auth.displayName }}</h1>
          <p class="text-sm text-ink-400 num">{{ maskedPhone }} · {{ auth.user?.city || '滨江市' }}</p>
        </div>
      </div>
      <button class="btn btn-outline !py-2 text-sm text-danger dark:text-red-300" @click="logout">
        <LogOut class="h-4 w-4" /> 退出登录
      </button>
    </div>

    <!-- Tabs -->
    <div class="mb-6 flex gap-1 overflow-x-auto rounded-xl bg-ink-100/70 p-1 dark:bg-white/8">
      <button
        v-for="t in tabs"
        :key="t.key"
        class="flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-all"
        :class="tab === t.key ? 'bg-card text-brand-700 shadow-sm dark:text-brand-200' : 'text-ink-400 hover:text-ink-600 dark:hover:text-ink-200'"
        @click="tab = t.key"
      >
        <component :is="t.icon" class="h-4 w-4" /> {{ t.label }}
      </button>
    </div>

    <!-- 概览 -->
    <div v-if="tab === 'overview'" class="grid gap-4 md:grid-cols-3">
      <div class="card p-6 md:col-span-2">
        <h3 class="font-bold">个人信息</h3>
        <dl class="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div class="rounded-xl bg-ink-50 p-3 dark:bg-white/5">
            <dt class="text-xs text-ink-400">姓名</dt>
            <dd class="mt-0.5 font-medium">{{ auth.user?.name || '未设置' }}</dd>
          </div>
          <div class="rounded-xl bg-ink-50 p-3 dark:bg-white/5">
            <dt class="text-xs text-ink-400">手机号</dt>
            <dd class="mt-0.5 font-medium num">{{ maskedPhone }}</dd>
          </div>
          <div class="rounded-xl bg-ink-50 p-3 dark:bg-white/5">
            <dt class="text-xs text-ink-400">性别 / 出生年份</dt>
            <dd class="mt-0.5 font-medium">{{ auth.user?.gender || '保密' }} · {{ auth.user?.birthYear || '未填写' }}</dd>
          </div>
          <div class="rounded-xl bg-ink-50 p-3 dark:bg-white/5">
            <dt class="text-xs text-ink-400">常住城市</dt>
            <dd class="mt-0.5 font-medium">{{ auth.user?.city || '滨江市' }}</dd>
          </div>
        </dl>
        <p class="mt-4 text-xs text-ink-300">身份信息仅用于挂号就诊（演示环境不联网传输）。</p>
      </div>
      <div class="flex flex-col gap-4">
        <div class="card p-5">
          <h3 class="font-bold">📅 待就诊</h3>
          <p class="num mt-2 text-3xl font-bold text-brand-700 dark:text-brand-200">{{ upcoming.length }}</p>
          <RouterLink to="/appointment" class="btn btn-primary mt-3 !py-2 text-sm">去预约挂号</RouterLink>
        </div>
        <div class="card p-5">
          <h3 class="font-bold">📒 病历记录</h3>
          <p class="num mt-2 text-3xl font-bold text-brand-700 dark:text-brand-200">{{ auth.records.length }}</p>
          <p class="mt-1 text-xs text-ink-400">AI 摘要 · 手动添加 · 医院导入</p>
          <button class="btn btn-outline mt-3 !py-2 text-sm" @click="tab = 'records'">去病历本</button>
        </div>
      </div>
    </div>

    <!-- 我的挂号 -->
    <div v-else-if="tab === 'appointments'">
      <div class="card">
        <div class="p-6">
          <h3 class="font-bold">我的挂号</h3>
          <div v-if="!auth.appointments.length" class="mt-4 rounded-xl bg-ink-50 p-6 text-center text-sm text-ink-400 dark:bg-white/5">
            还没有挂号记录，<RouterLink to="/appointment" class="text-brand-600">去预约 →</RouterLink>
          </div>
          <div v-else class="mt-4 grid gap-3">
            <div v-for="a in auth.appointments" :key="a.id" class="flex flex-wrap items-center gap-4 rounded-xl border border-ink-100 p-4 dark:border-white/10">
              <div class="min-w-0 flex-1">
                <p class="font-semibold">
                  {{ a.hospitalName }} · {{ a.deptName }}
                  <span class="badge ml-1.5" :class="a.status === 'booked' ? 'badge-ok' : 'badge-neutral'">{{ a.status === 'booked' ? '已预约' : '已取消' }}</span>
                </p>
                <p class="mt-0.5 text-xs text-ink-400 num">
                  {{ a.doctorName }} · {{ a.date }}（{{ a.weekday }}）· {{ a.slotLabel }} · 就诊人：{{ a.patient.name }}
                </p>
              </div>
              <template v-if="a.status === 'booked'">
                <div class="text-center">
                  <p class="text-xs text-ink-400">排队号</p>
                  <p class="num font-bold text-brand-700 dark:text-brand-200">A{{ a.queueNo }}</p>
                </div>
                <div class="text-center">
                  <p class="text-xs text-ink-400">预计叫号</p>
                  <p class="num font-bold text-brand-700 dark:text-brand-200">{{ a.estimatedTime }}</p>
                </div>
                <button class="btn btn-outline !py-1.5 text-xs text-danger dark:text-red-300" @click="cancelAppt(a.id)">取消预约</button>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 病历本 -->
    <div v-else-if="tab === 'records'">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p class="text-sm text-ink-400">一份病历跟着你走。AI 摘要会自动归档，也可以手动补充。</p>
        <button class="btn btn-primary !py-2 text-sm" @click="recordModal = true"><Plus class="h-4 w-4" /> 添加记录</button>
      </div>
      <div v-if="!auth.records.length" class="card p-10 text-center text-ink-400">
        <span class="text-4xl">📭</span>
        <p class="mt-2 text-sm">病历本还是空的。去和涅缇诺聊聊症状，生成的摘要会自动存进来；也可以手动添加。</p>
        <RouterLink to="/chat" class="btn btn-primary mt-3 !py-2 text-sm">去问诊助手</RouterLink>
      </div>
      <div v-else class="grid gap-3 md:grid-cols-2">
        <div v-for="r in auth.records" :key="r.id" class="card p-5">
          <div class="flex items-center gap-2">
            <span class="badge badge-brand">{{ RECORD_SOURCE_LABEL[r.source] ?? r.source }}</span>
            <span class="badge badge-neutral">{{ r.type }}</span>
            <span class="ml-auto text-xs text-ink-300 num">{{ r.date }}</span>
          </div>
          <h3 class="mt-2 font-bold">{{ r.title }}</h3>
          <p v-if="r.hospital || r.dept" class="text-xs text-ink-400">{{ [r.hospital, r.dept].filter(Boolean).join(' · ') }}</p>
          <p class="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-500 dark:text-ink-300">{{ r.summary }}</p>
          <div class="mt-2 flex justify-end">
            <button class="btn btn-ghost !p-1.5 text-xs text-danger dark:text-red-300" @click="removeRecord(r.id)"><Trash2 class="h-3.5 w-3.5" /> 删除</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 健康趋势 -->
    <div v-else-if="tab === 'health'">
      <p class="mb-4 text-sm text-ink-400">定期记录体重、血压、心率，趋势图帮你和医生一眼看懂变化（数据仅存本地演示库）。</p>
      <div class="card mb-4">
        <div class="p-4">
          <h3 class="mb-3 font-bold">＋ 记一笔</h3>
          <form class="grid grid-cols-2 gap-3 md:grid-cols-5" @submit.prevent="addHealthPoint">
            <label class="block">
              <span class="mb-1 block text-xs text-ink-400">日期</span>
              <input v-model="healthForm.date" type="date" class="input num" />
            </label>
            <label class="block">
              <span class="mb-1 block text-xs text-ink-400">体重 (kg)</span>
              <input v-model="healthForm.weight" type="number" step="0.1" min="1" max="500" placeholder="如 68.5" class="input num" />
            </label>
            <label class="block">
              <span class="mb-1 block text-xs text-ink-400">收缩压</span>
              <input v-model="healthForm.systolic" type="number" min="40" max="300" placeholder="如 120" class="input num" />
            </label>
            <label class="block">
              <span class="mb-1 block text-xs text-ink-400">舒张压</span>
              <input v-model="healthForm.diastolic" type="number" min="30" max="200" placeholder="如 80" class="input num" />
            </label>
            <label class="block">
              <span class="mb-1 block text-xs text-ink-400">心率 (bpm)</span>
              <input v-model="healthForm.heartRate" type="number" min="20" max="250" placeholder="如 72" class="input num" />
            </label>
            <div class="col-span-2 flex md:col-span-5">
              <button type="submit" class="btn btn-primary !py-2 text-sm">保存记录</button>
            </div>
          </form>
        </div>
      </div>

      <div v-if="!auth.health.length" class="card p-10 text-center text-ink-400">
        <span class="text-4xl">📈</span>
        <p class="mt-2 text-sm">还没有健康数据，记一笔看看。</p>
      </div>
      <div v-else class="grid gap-4 md:grid-cols-2">
        <HealthChart title="体重趋势" unit="kg" :series="weightSeries" />
        <HealthChart title="血压趋势" unit="mmHg" :colors="['#0e7a95', '#33b1cc']" :series="bpSeries" />
        <HealthChart title="心率趋势" unit="bpm" :colors="['#1494b3']" :series="hrSeries" class="md:col-span-2" />
      </div>

      <div v-if="auth.health.length" class="card mt-4">
        <div class="p-4">
          <h3 class="mb-2 font-bold">最近记录</h3>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="text-left text-xs text-ink-400">
                  <th class="py-2 pr-4 font-medium">日期</th>
                  <th class="py-2 pr-4 font-medium">体重</th>
                  <th class="py-2 pr-4 font-medium">血压</th>
                  <th class="py-2 pr-4 font-medium">心率</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="p in sortedHealth.slice(-5).reverse()" :key="p.id" class="border-t border-ink-100 dark:border-white/8">
                  <td class="py-2 pr-4 num text-ink-600 dark:text-ink-200">{{ p.date }}</td>
                  <td class="py-2 pr-4 num">{{ p.weight ?? '—' }} kg</td>
                  <td class="py-2 pr-4 num">{{ p.systolic ?? '—' }} / {{ p.diastolic ?? '—' }} mmHg</td>
                  <td class="py-2 pr-4 num">{{ p.heartRate ?? '—' }} bpm</td>
                  <td class="py-2">
                    <button class="btn btn-ghost !p-1 text-danger dark:text-red-300" @click="api.removeHealth(p.id).then(() => auth.refreshAll())">
                      <Trash2 class="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- 家庭成员 -->
    <div v-else-if="tab === 'members'">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p class="text-sm text-ink-400">帮爸妈、帮孩子挂号时，就诊人一键切换。</p>
        <button class="btn btn-primary !py-2 text-sm" @click="memberModal = true"><Plus class="h-4 w-4" /> 添加成员</button>
      </div>
      <div v-if="!auth.members.length" class="card p-10 text-center text-ink-400">
        <span class="text-4xl">👨‍👩‍👧</span>
        <p class="mt-2 text-sm">还没有家庭成员。添加后，挂号时可以直接选他们作为就诊人。</p>
      </div>
      <div v-else class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="m in auth.members" :key="m.id" class="card flex items-center gap-3 p-4">
          <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 font-bold text-brand-700 dark:bg-brand-900/50 dark:text-brand-200">{{ m.name.slice(0, 1) }}</span>
          <div class="min-w-0 flex-1">
            <p class="font-bold">{{ m.name }} <span class="ml-1 text-xs font-normal text-ink-400">{{ m.relation }}</span></p>
            <p class="text-xs text-ink-400">{{ m.gender }} · {{ m.birthYear || '未填出生年份' }}</p>
          </div>
          <button class="btn btn-ghost !p-1.5 text-danger dark:text-red-300" @click="removeMember(m.id)"><Trash2 class="h-4 w-4" /></button>
        </div>
      </div>
    </div>

    <!-- 设置 -->
    <div v-else-if="tab === 'settings'" class="max-w-2xl">
      <div class="card">
        <div class="p-6">
          <h3 class="font-bold">账号与隐私</h3>
          <div class="mt-4 space-y-4">
            <div class="flex items-center justify-between gap-4 rounded-xl bg-ink-50 p-4 dark:bg-white/5">
              <div>
                <p class="text-sm font-semibold">预约提醒通知</p>
                <p class="text-xs text-ink-400">就诊前一天与取号时提醒（演示）</p>
              </div>
              <input v-model="settings.notify" type="checkbox" class="h-5 w-5 accent-brand-600" />
            </div>
            <div class="flex items-center justify-between gap-4 rounded-xl bg-ink-50 p-4 dark:bg-white/5">
              <div>
                <p class="text-sm font-semibold">允许医院导入就诊记录</p>
                <p class="text-xs text-ink-400">就诊后由医院系统同步病历到你的病历本</p>
              </div>
              <input v-model="settings.hospitalImport" type="checkbox" class="h-5 w-5 accent-brand-600" />
            </div>
          </div>
          <div class="mt-4 flex items-start gap-2 rounded-xl bg-brand-50/70 p-3.5 text-xs leading-relaxed text-ink-500 dark:bg-brand-900/25 dark:text-ink-300">
            <ShieldCheck class="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-300" />
            隐私承诺：健康信息属于你本人。密码使用 scrypt 加盐哈希存储；会话仅以 httpOnly Cookie 传递；我们不会向任何第三方出售你的病历数据。
          </div>
        </div>
      </div>
    </div>

    <!-- 添加记录弹窗 -->
    <Teleport to="body">
      <div v-if="recordModal" class="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/40 p-4" @click.self="recordModal = false">
        <div class="card w-full max-w-md p-6">
          <h3 class="font-bold">添加病历记录</h3>
          <form class="mt-4 space-y-3" @submit.prevent="addRecord">
            <label class="block">
              <span class="mb-1 block text-xs font-medium text-ink-400">标题 *</span>
              <input v-model="recordForm.title" type="text" placeholder="如：2026 体检报告" class="input" />
            </label>
            <div class="grid grid-cols-2 gap-3">
              <label class="block">
                <span class="mb-1 block text-xs font-medium text-ink-400">类型</span>
                <select v-model="recordForm.type" class="input">
                  <option>门诊记录</option>
                  <option>检查报告</option>
                  <option>住院记录</option>
                  <option>用药记录</option>
                  <option>其他</option>
                </select>
              </label>
              <label class="block">
                <span class="mb-1 block text-xs font-medium text-ink-400">日期</span>
                <input v-model="recordForm.date" type="date" class="input num" />
              </label>
            </div>
            <label class="block">
              <span class="mb-1 block text-xs font-medium text-ink-400">医院 / 科室</span>
              <input v-model="recordForm.hospital" type="text" placeholder="如：滨江市第一人民医院 · 内科" class="input" />
            </label>
            <label class="block">
              <span class="mb-1 block text-xs font-medium text-ink-400">摘要</span>
              <textarea v-model="recordForm.summary" rows="3" class="input resize-none" placeholder="诊断、医嘱、用药等要点" />
            </label>
            <div class="flex justify-end gap-2 pt-1">
              <button type="button" class="btn btn-ghost" @click="recordModal = false">取消</button>
              <button type="submit" class="btn btn-primary">保存到病历本</button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <!-- 添加成员弹窗 -->
    <Teleport to="body">
      <div v-if="memberModal" class="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/40 p-4" @click.self="memberModal = false">
        <div class="card w-full max-w-md p-6">
          <h3 class="font-bold">添加家庭成员</h3>
          <form class="mt-4 space-y-3" @submit.prevent="addMember">
            <div class="grid grid-cols-2 gap-3">
              <label class="block">
                <span class="mb-1 block text-xs font-medium text-ink-400">姓名 *</span>
                <input v-model="memberForm.name" type="text" placeholder="如：王秀兰" class="input" />
              </label>
              <label class="block">
                <span class="mb-1 block text-xs font-medium text-ink-400">关系</span>
                <select v-model="memberForm.relation" class="input">
                  <option>配偶</option>
                  <option>父亲</option>
                  <option>母亲</option>
                  <option>子女</option>
                  <option>祖父母</option>
                  <option>其他亲属</option>
                </select>
              </label>
            </div>
            <div class="grid grid-cols-3 gap-3">
              <label class="block">
                <span class="mb-1 block text-xs font-medium text-ink-400">性别</span>
                <select v-model="memberForm.gender" class="input">
                  <option value="">保密</option>
                  <option>男</option>
                  <option>女</option>
                </select>
              </label>
              <label class="block">
                <span class="mb-1 block text-xs font-medium text-ink-400">出生年份</span>
                <input v-model="memberForm.birthYear" type="text" placeholder="如 1958" maxlength="4" class="input num" />
              </label>
              <label class="block">
                <span class="mb-1 block text-xs font-medium text-ink-400">手机号</span>
                <input v-model="memberForm.phone" type="tel" maxlength="11" class="input num" />
              </label>
            </div>
            <div class="flex justify-end gap-2 pt-1">
              <button type="button" class="btn btn-ghost" @click="memberModal = false">取消</button>
              <button type="submit" class="btn btn-primary">添加</button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>
