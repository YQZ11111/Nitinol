<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import NiAvatar from '@/components/NiAvatar.vue'
import { useI18n } from '@/composables/useI18n'

const router = useRouter()
const { locale } = useI18n()

// 模拟用户数据
const userData = ref({
  phone: '18379990015',
  password: '123456',
  nickname: '涅缇诺用户',
  avatar: '',
  email: 'user@example.com',
  securityPhone: '18379990015',
  securityEmail: '',
  joinDate: '2024-01-15',
  healthDays: 127,
  lastSickDate: '2024-09-20',
})

// 编辑状态
const isEditingProfile = ref(false)
const isEditingSecurity = ref(false)
const isEditingPassword = ref(false)

// 编辑表单
const editForm = ref({
  nickname: userData.value.nickname,
  avatar: userData.value.avatar,
})

const securityForm = ref({
  securityPhone: userData.value.securityPhone,
  securityEmail: userData.value.securityEmail,
})

const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})

// 当前选中的标签页
const activeTab = ref('overview')

// 标签页列表
const tabs = computed(() => [
  {
    id: 'overview',
    label: locale.value === 'zh' ? '总览' : 'Overview',
    icon: '📊',
  },
  {
    id: 'medical',
    label: locale.value === 'zh' ? '个人病例' : 'Medical Records',
    icon: '📋',
  },
  {
    id: 'medication',
    label: locale.value === 'zh' ? '用药提醒' : 'Medication',
    icon: '💊',
  },
  {
    id: 'appointments',
    label: locale.value === 'zh' ? '预约管理' : 'Appointments',
    icon: '📅',
  },
  {
    id: 'health',
    label: locale.value === 'zh' ? '健康档案' : 'Health Records',
    icon: '📁',
  },
])

// 模拟数据
const medicalRecords = ref([
  {
    id: 1,
    date: '2024-12-15',
    hospital:
      locale.value === 'zh' ? '上海瑞金医院' : 'Shanghai Ruijin Hospital',
    department: locale.value === 'zh' ? '心内科' : 'Cardiology',
    doctor: locale.value === 'zh' ? '张医生' : 'Dr. Zhang',
    diagnosis: locale.value === 'zh' ? '高血压随访' : 'Hypertension Follow-up',
    status: 'completed',
  },
  {
    id: 2,
    date: '2024-11-20',
    hospital: locale.value === 'zh' ? '北京协和医院' : 'Beijing Union Hospital',
    department: locale.value === 'zh' ? '内分泌科' : 'Endocrinology',
    doctor: locale.value === 'zh' ? '李医生' : 'Dr. Li',
    diagnosis:
      locale.value === 'zh' ? '甲状腺功能检查' : 'Thyroid Function Test',
    status: 'completed',
  },
  {
    id: 3,
    date: '2024-10-08',
    hospital:
      locale.value === 'zh' ? '广州中山医院' : 'Guangzhou Zhongshan Hospital',
    department: locale.value === 'zh' ? '消化内科' : 'Gastroenterology',
    doctor: locale.value === 'zh' ? '王医生' : 'Dr. Wang',
    diagnosis: locale.value === 'zh' ? '慢性胃炎' : 'Chronic Gastritis',
    status: 'completed',
  },
])

const medications = ref([
  {
    id: 1,
    name: locale.value === 'zh' ? '阿司匹林' : 'Aspirin',
    dosage: locale.value === 'zh' ? '100mg/片' : '100mg/tablet',
    frequency: locale.value === 'zh' ? '每日一次' : 'Once daily',
    time: '08:00',
    reminder: true,
    stock: 15,
  },
  {
    id: 2,
    name: locale.value === 'zh' ? '维生素D' : 'Vitamin D',
    dosage: locale.value === 'zh' ? '500IU/粒' : '500IU/capsule',
    frequency: locale.value === 'zh' ? '每日一次' : 'Once daily',
    time: '12:00',
    reminder: true,
    stock: 30,
  },
  {
    id: 3,
    name: locale.value === 'zh' ? '钙片' : 'Calcium',
    dosage: locale.value === 'zh' ? '600mg/片' : '600mg/tablet',
    frequency: locale.value === 'zh' ? '每日两次' : 'Twice daily',
    time: '20:00',
    reminder: false,
    stock: 45,
  },
])

const appointments = ref([
  {
    id: 1,
    date: '2025-01-20',
    time: '09:30',
    hospital:
      locale.value === 'zh' ? '上海瑞金医院' : 'Shanghai Ruijin Hospital',
    department: locale.value === 'zh' ? '心内科' : 'Cardiology',
    doctor: locale.value === 'zh' ? '张医生' : 'Dr. Zhang',
    status: 'upcoming',
  },
  {
    id: 2,
    date: '2025-02-05',
    time: '14:00',
    hospital: locale.value === 'zh' ? '北京协和医院' : 'Beijing Union Hospital',
    department: locale.value === 'zh' ? '内分泌科' : 'Endocrinology',
    doctor: locale.value === 'zh' ? '李医生' : 'Dr. Li',
    status: 'upcoming',
  },
])

const healthRecords = ref([
  {
    id: 1,
    type: locale.value === 'zh' ? '体检报告' : 'Physical Examination',
    date: '2024-12-01',
    hospital: locale.value === 'zh' ? '美年大健康' : 'Meinian Health',
    items:
      locale.value === 'zh'
        ? '血常规、尿常规、肝功能、肾功能'
        : 'Blood routine, Urine routine, Liver function, Kidney function',
    status: 'normal',
  },
  {
    id: 2,
    type: locale.value === 'zh' ? '心电图' : 'ECG',
    date: '2024-11-15',
    hospital:
      locale.value === 'zh' ? '上海瑞金医院' : 'Shanghai Ruijin Hospital',
    items: locale.value === 'zh' ? '静息心电图' : 'Resting ECG',
    status: 'normal',
  },
  {
    id: 3,
    type: locale.value === 'zh' ? '胸部CT' : 'Chest CT',
    date: '2024-10-20',
    hospital: locale.value === 'zh' ? '北京协和医院' : 'Beijing Union Hospital',
    items: locale.value === 'zh' ? '胸部平扫' : 'Chest plain scan',
    status: 'attention',
  },
])

// 生成热力图数据（最近180天）
const generateHeatmapData = () => {
  const data = []
  const today = new Date()
  for (let i = 179; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().split('T')[0]
    // 模拟健康状态：0=生病, 1=一般, 2=良好, 3=很好, 4=优秀
    let level = Math.floor(Math.random() * 3) + 2 // 默认2-4级
    if (dateStr < '2024-09-20' && dateStr > '2024-09-10') {
      level = 0 // 生病期间
    }
    data.push({ date: dateStr, level })
  }
  return data
}

const heatmapData = ref(generateHeatmapData())

// 计算连续健康天数
const consecutiveHealthyDays = computed(() => {
  let count = 0
  const reversed = [...heatmapData.value].reverse()
  for (const day of reversed) {
    if (day.level > 0) {
      count++
    } else {
      break
    }
  }
  return count
})

// 健康鼓励语
const healthEncouragement = computed(() => {
  const days = consecutiveHealthyDays.value
  if (locale.value === 'zh') {
    if (days >= 100) return `太棒了！您已保持健康 ${days} 天，继续保持！`
    if (days >= 30) return `不错！您已保持健康 ${days} 天，坚持就是胜利！`
    if (days >= 7) return `很好！您已保持健康 ${days} 天，继续保持良好习惯！`
    return `加油！您已保持健康 ${days} 天，注意身体哦！`
  } else {
    if (days >= 100)
      return `Excellent! You've stayed healthy for ${days} days, keep it up!`
    if (days >= 30)
      return `Great! You've stayed healthy for ${days} days, persistence is key!`
    if (days >= 7)
      return `Good job! You've stayed healthy for ${days} days, keep the good habits!`
    return `Keep going! You've stayed healthy for ${days} days, take care of yourself!`
  }
})

// 获取热力图单元格颜色
const getHeatmapColor = (level: number) => {
  const colors = ['#ef4444', '#fbbf24', '#34d399', '#10b981', '#059669']
  return colors[level] || '#e5e7eb'
}

// 获取热力图月份标签（与周对齐）
const getMonthLabels = () => {
  const labels = []
  const today = new Date()
  const totalWeeks = 26

  // 计算每列对应的日期，并在月份变化时添加标签
  for (let weekIndex = 0; weekIndex < totalWeeks; weekIndex++) {
    const date = new Date(today)
    // 从后往前推，计算该列第一天的日期
    const daysAgo = (totalWeeks - weekIndex - 1) * 7 + 3 // 取每周中间的一天
    date.setDate(date.getDate() - daysAgo)

    // 如果是该月的第一个显示周，或者是第一列
    const month = date.getMonth()
    const prevDate = new Date(date)
    prevDate.setDate(prevDate.getDate() - 7)

    // 当月份变化时，或者是第一列时显示月份
    if (weekIndex === 0 || prevDate.getMonth() !== month) {
      labels.push({
        weekIndex,
        month: date.toLocaleString(locale.value === 'zh' ? 'zh-CN' : 'en-US', {
          month: 'short',
        }),
      })
    }
  }
  return labels
}

// 保存个人资料
const saveProfile = () => {
  userData.value.nickname = editForm.value.nickname
  userData.value.avatar = editForm.value.avatar
  isEditingProfile.value = false
}

// 保存安全设置
const saveSecurity = () => {
  userData.value.securityPhone = securityForm.value.securityPhone
  userData.value.securityEmail = securityForm.value.securityEmail
  isEditingSecurity.value = false
}

// 保存密码
const savePassword = () => {
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    alert(
      locale.value === 'zh' ? '两次输入的密码不一致' : 'Passwords do not match',
    )
    return
  }
  if (passwordForm.value.oldPassword !== userData.value.password) {
    alert(locale.value === 'zh' ? '原密码错误' : 'Incorrect old password')
    return
  }
  userData.value.password = passwordForm.value.newPassword
  passwordForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' }
  isEditingPassword.value = false
  alert(
    locale.value === 'zh' ? '密码修改成功' : 'Password changed successfully',
  )
}

// 切换用药提醒
const toggleMedicationReminder = (id: number) => {
  const med = medications.value.find((m) => m.id === id)
  if (med) {
    med.reminder = !med.reminder
  }
}

// 退出登录
const handleLogout = () => {
  localStorage.removeItem('isLoggedIn')
  localStorage.removeItem('userData')
  router.push('/')
}

// 获取状态文本
const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    completed: locale.value === 'zh' ? '已完成' : 'Completed',
    upcoming: locale.value === 'zh' ? '待就诊' : 'Upcoming',
    cancelled: locale.value === 'zh' ? '已取消' : 'Cancelled',
    normal: locale.value === 'zh' ? '正常' : 'Normal',
    attention: locale.value === 'zh' ? '需关注' : 'Attention',
  }
  return map[status] || status
}
</script>

<template>
  <div class="profile-wrapper">
    <div class="main-content">
      <!-- 头部信息卡片 -->
      <section class="mica-card island-padding mb-6">
        <div class="flex flex-col gap-6 lg:flex-row lg:items-center">
          <!-- 头像和基本信息 -->
          <div class="flex items-center gap-4">
            <div class="relative">
              <NiAvatar size="2xl" rounded="2xl" />
              <button
                class="absolute -right-1 -bottom-1 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary-100)] text-white shadow-lg transition-transform hover:scale-110"
                @click="isEditingProfile = true"
              >
                ✏️
              </button>
            </div>
            <div>
              <h1 class="text-2xl font-bold text-[var(--color-text-100)]">
                {{ userData.nickname }}
              </h1>
              <p class="text-sm text-[var(--color-text-200)] opacity-60">
                {{ locale === 'zh' ? '手机号' : 'Phone' }}:
                {{ userData.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') }}
              </p>
              <p class="mt-1 text-xs text-[var(--color-text-200)] opacity-40">
                {{ locale === 'zh' ? '加入时间' : 'Joined' }}:
                {{ userData.joinDate }}
              </p>
            </div>
          </div>

          <!-- 健康天数统计 -->
          <div class="flex-1 lg:text-center">
            <div
              class="inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-emerald-500/10 to-teal-500/10 px-6 py-4"
            >
              <span class="text-4xl">🏆</span>
              <div class="text-left">
                <div class="text-3xl font-bold text-emerald-500">
                  {{ consecutiveHealthyDays }}
                </div>
                <div class="text-xs text-[var(--color-text-200)] opacity-60">
                  {{ locale === 'zh' ? '天保持健康' : 'Days Healthy' }}
                </div>
              </div>
            </div>
          </div>

          <!-- 快捷操作 -->
          <div class="flex flex-wrap gap-2 lg:justify-end">
            <button
              class="btn-sub px-4 py-2 text-sm"
              @click="isEditingProfile = true"
            >
              {{ locale === 'zh' ? '编辑资料' : 'Edit Profile' }}
            </button>
            <button
              class="btn-sub px-4 py-2 text-sm"
              @click="isEditingSecurity = true"
            >
              {{ locale === 'zh' ? '安全设置' : 'Security' }}
            </button>
            <button
              class="btn-sub px-4 py-2 text-sm"
              @click="isEditingPassword = true"
            >
              {{ locale === 'zh' ? '修改密码' : 'Change Password' }}
            </button>
            <button
              class="btn-sub px-4 py-2 text-sm text-red-500 hover:bg-red-500/10"
              @click="handleLogout"
            >
              {{ locale === 'zh' ? '退出登录' : 'Logout' }}
            </button>
          </div>
        </div>

        <!-- 健康鼓励语 -->
        <div
          class="mt-6 rounded-xl bg-gradient-to-r from-[var(--color-primary-100)]/10 to-[var(--color-accent-100)]/10 p-4"
        >
          <p
            class="text-center text-sm font-medium text-[var(--color-text-100)]"
          >
            {{ healthEncouragement }}
          </p>
        </div>

        <!-- 健康热力图 -->
        <div class="mt-6">
          <h3 class="mb-4 text-sm font-bold text-[var(--color-text-100)]">
            {{
              locale === 'zh'
                ? '健康热力图 (最近6个月)'
                : 'Health Heatmap (Last 6 Months)'
            }}
          </h3>
          <div class="overflow-x-auto">
            <div class="min-w-[600px]">
              <!-- 月份标签 - 与热力图周对齐 -->
              <div class="mb-2 flex gap-1">
                <div
                  v-for="(week, weekIndex) in 26"
                  :key="weekIndex"
                  class="flex w-3 flex-col items-center"
                >
                  <span
                    v-if="
                      getMonthLabels().find((l) => l.weekIndex === weekIndex)
                    "
                    class="text-xs whitespace-nowrap text-[var(--color-text-200)] opacity-50"
                  >
                    {{
                      getMonthLabels().find((l) => l.weekIndex === weekIndex)
                        ?.month
                    }}
                  </span>
                </div>
              </div>
              <!-- 热力图网格 -->
              <div class="flex gap-1">
                <div
                  v-for="(week, weekIndex) in 26"
                  :key="weekIndex"
                  class="flex flex-col gap-1"
                >
                  <div
                    v-for="(day, dayIndex) in 7"
                    :key="dayIndex"
                    class="h-3 w-3 rounded-sm"
                    :style="{
                      backgroundColor: getHeatmapColor(
                        heatmapData[weekIndex * 7 + dayIndex]?.level || 0,
                      ),
                    }"
                    :title="heatmapData[weekIndex * 7 + dayIndex]?.date"
                  ></div>
                </div>
              </div>
              <!-- 图例 -->
              <div class="mt-3 flex items-center justify-end gap-3">
                <span class="text-xs text-[var(--color-text-200)] opacity-50">
                  {{ locale === 'zh' ? '生病' : 'Sick' }}
                </span>
                <div class="flex gap-1">
                  <div
                    v-for="level in 5"
                    :key="level"
                    class="h-3 w-3 rounded-sm"
                    :style="{ backgroundColor: getHeatmapColor(level - 1) }"
                  ></div>
                </div>
                <span class="text-xs text-[var(--color-text-200)] opacity-50">
                  {{ locale === 'zh' ? '健康' : 'Healthy' }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 标签页导航 -->
      <div class="mb-6 flex gap-2 overflow-x-auto pb-2">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="rounded-xl px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-all"
          :class="[
            activeTab === tab.id
              ? 'bg-[var(--color-primary-100)] text-white'
              : 'bg-[var(--color-text-100)]/5 text-[var(--color-text-100)] hover:bg-[var(--color-primary-100)]/10',
          ]"
          @click="activeTab = tab.id"
        >
          <span class="mr-1">{{ tab.icon }}</span
          >{{ tab.label }}
        </button>
      </div>

      <!-- 总览标签页 -->
      <div
        v-if="activeTab === 'overview'"
        class="grid grid-cols-1 gap-6 lg:grid-cols-2"
      >
        <!-- 快捷入口 -->
        <div class="mica-card island-padding">
          <h3 class="mb-4 text-lg font-bold text-[var(--color-text-100)]">
            {{ locale === 'zh' ? '快捷入口' : 'Quick Access' }}
          </h3>
          <div class="grid grid-cols-2 gap-3">
            <button
              class="flex items-center gap-3 rounded-xl bg-[var(--color-text-100)]/5 p-4 text-left transition-all hover:bg-[var(--color-primary-100)]/10"
              @click="activeTab = 'medical'"
            >
              <span class="text-2xl">📋</span>
              <div>
                <div class="text-sm font-bold text-[var(--color-text-100)]">
                  {{ locale === 'zh' ? '个人病例' : 'Medical Records' }}
                </div>
                <div class="text-xs text-[var(--color-text-200)] opacity-50">
                  {{ medicalRecords.length }}
                  {{ locale === 'zh' ? '条记录' : 'records' }}
                </div>
              </div>
            </button>
            <button
              class="flex items-center gap-3 rounded-xl bg-[var(--color-text-100)]/5 p-4 text-left transition-all hover:bg-[var(--color-primary-100)]/10"
              @click="activeTab = 'medication'"
            >
              <span class="text-2xl">💊</span>
              <div>
                <div class="text-sm font-bold text-[var(--color-text-100)]">
                  {{ locale === 'zh' ? '用药提醒' : 'Medication' }}
                </div>
                <div class="text-xs text-[var(--color-text-200)] opacity-50">
                  {{ medications.length }}
                  {{ locale === 'zh' ? '种药物' : 'medications' }}
                </div>
              </div>
            </button>
            <button
              class="flex items-center gap-3 rounded-xl bg-[var(--color-text-100)]/5 p-4 text-left transition-all hover:bg-[var(--color-primary-100)]/10"
              @click="activeTab = 'appointments'"
            >
              <span class="text-2xl">📅</span>
              <div>
                <div class="text-sm font-bold text-[var(--color-text-100)]">
                  {{ locale === 'zh' ? '预约管理' : 'Appointments' }}
                </div>
                <div class="text-xs text-[var(--color-text-200)] opacity-50">
                  {{
                    appointments.filter((a) => a.status === 'upcoming').length
                  }}
                  {{ locale === 'zh' ? '个待就诊' : 'upcoming' }}
                </div>
              </div>
            </button>
            <button
              class="flex items-center gap-3 rounded-xl bg-[var(--color-text-100)]/5 p-4 text-left transition-all hover:bg-[var(--color-primary-100)]/10"
              @click="activeTab = 'health'"
            >
              <span class="text-2xl">📁</span>
              <div>
                <div class="text-sm font-bold text-[var(--color-text-100)]">
                  {{ locale === 'zh' ? '健康档案' : 'Health Records' }}
                </div>
                <div class="text-xs text-[var(--color-text-200)] opacity-50">
                  {{ healthRecords.length }}
                  {{ locale === 'zh' ? '份档案' : 'records' }}
                </div>
              </div>
            </button>
          </div>
        </div>

        <!-- 最近活动 -->
        <div class="mica-card island-padding">
          <h3 class="mb-4 text-lg font-bold text-[var(--color-text-100)]">
            {{ locale === 'zh' ? '最近活动' : 'Recent Activity' }}
          </h3>
          <div class="space-y-3">
            <div
              v-for="record in medicalRecords.slice(0, 3)"
              :key="record.id"
              class="flex items-center gap-3 rounded-xl border-l-4 border-[var(--color-primary-100)] bg-[var(--color-text-100)]/5 p-3"
            >
              <div class="flex-1">
                <div class="text-sm font-bold text-[var(--color-text-100)]">
                  {{ record.diagnosis }}
                </div>
                <div class="text-xs text-[var(--color-text-200)] opacity-50">
                  {{ record.hospital }} · {{ record.date }}
                </div>
              </div>
              <span
                class="rounded-full bg-emerald-500/10 px-2 py-1 text-xs text-emerald-500"
              >
                {{ getStatusText(record.status) }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 个人病例标签页 -->
      <div v-if="activeTab === 'medical'" class="mica-card island-padding">
        <div class="mb-4 flex items-center justify-between">
          <h3 class="text-lg font-bold text-[var(--color-text-100)]">
            {{ locale === 'zh' ? '个人病例' : 'Medical Records' }}
          </h3>
          <button class="btn-main px-4 py-2 text-sm">
            {{ locale === 'zh' ? '添加病例' : 'Add Record' }}
          </button>
        </div>
        <div class="space-y-4">
          <div
            v-for="record in medicalRecords"
            :key="record.id"
            class="rounded-xl border border-[var(--color-text-100)]/10 bg-[var(--color-text-100)]/5 p-4"
          >
            <div class="flex items-start justify-between">
              <div>
                <div class="text-lg font-bold text-[var(--color-text-100)]">
                  {{ record.diagnosis }}
                </div>
                <div
                  class="mt-1 text-sm text-[var(--color-text-200)] opacity-70"
                >
                  {{ record.hospital }} · {{ record.department }}
                </div>
                <div
                  class="mt-1 text-xs text-[var(--color-text-200)] opacity-50"
                >
                  {{ locale === 'zh' ? '主治医生' : 'Doctor' }}:
                  {{ record.doctor }}
                </div>
              </div>
              <div class="text-right">
                <div class="text-sm text-[var(--color-text-200)] opacity-60">
                  {{ record.date }}
                </div>
                <span
                  class="mt-2 inline-block rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-500"
                >
                  {{ getStatusText(record.status) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 用药提醒标签页 -->
      <div v-if="activeTab === 'medication'" class="mica-card island-padding">
        <div class="mb-4 flex items-center justify-between">
          <h3 class="text-lg font-bold text-[var(--color-text-100)]">
            {{ locale === 'zh' ? '用药提醒' : 'Medication Reminders' }}
          </h3>
          <button class="btn-main px-4 py-2 text-sm">
            {{ locale === 'zh' ? '添加药物' : 'Add Medication' }}
          </button>
        </div>
        <div class="space-y-4">
          <div
            v-for="med in medications"
            :key="med.id"
            class="flex items-center justify-between rounded-xl border border-[var(--color-text-100)]/10 bg-[var(--color-text-100)]/5 p-4"
          >
            <div class="flex items-center gap-4">
              <div
                class="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-primary-100)]/10 text-2xl"
              >
                💊
              </div>
              <div>
                <div class="text-lg font-bold text-[var(--color-text-100)]">
                  {{ med.name }}
                </div>
                <div class="text-sm text-[var(--color-text-200)] opacity-60">
                  {{ med.dosage }} · {{ med.frequency }} · {{ med.time }}
                </div>
                <div class="text-xs text-[var(--color-text-200)] opacity-40">
                  {{ locale === 'zh' ? '库存' : 'Stock' }}: {{ med.stock }}
                  {{ locale === 'zh' ? '天' : 'days' }}
                </div>
              </div>
            </div>
            <button
              class="rounded-full px-4 py-2 text-sm font-medium transition-all"
              :class="
                med.reminder
                  ? 'bg-[var(--color-primary-100)] text-white'
                  : 'bg-[var(--color-text-100)]/10 text-[var(--color-text-100)]'
              "
              @click="toggleMedicationReminder(med.id)"
            >
              {{
                med.reminder
                  ? locale === 'zh'
                    ? '提醒开启'
                    : 'On'
                  : locale === 'zh'
                    ? '提醒关闭'
                    : 'Off'
              }}
            </button>
          </div>
        </div>
      </div>

      <!-- 预约管理标签页 -->
      <div v-if="activeTab === 'appointments'" class="mica-card island-padding">
        <div class="mb-4 flex items-center justify-between">
          <h3 class="text-lg font-bold text-[var(--color-text-100)]">
            {{ locale === 'zh' ? '预约管理' : 'Appointments' }}
          </h3>
          <button
            class="btn-main px-4 py-2 text-sm"
            @click="router.push('/appointment')"
          >
            {{ locale === 'zh' ? '新建预约' : 'New Appointment' }}
          </button>
        </div>
        <div class="space-y-4">
          <div
            v-for="apt in appointments"
            :key="apt.id"
            class="rounded-xl border border-[var(--color-text-100)]/10 bg-[var(--color-text-100)]/5 p-4"
          >
            <div class="flex items-start justify-between">
              <div class="flex items-center gap-4">
                <div
                  class="flex h-14 w-14 flex-col items-center justify-center rounded-xl bg-[var(--color-primary-100)]/10"
                >
                  <span class="text-xs text-[var(--color-primary-100)]"
                    >{{ apt.date.split('-')[1] }}/{{
                      apt.date.split('-')[2]
                    }}</span
                  >
                  <span
                    class="text-lg font-bold text-[var(--color-primary-100)]"
                    >{{ apt.time }}</span
                  >
                </div>
                <div>
                  <div class="text-lg font-bold text-[var(--color-text-100)]">
                    {{ apt.hospital }}
                  </div>
                  <div class="text-sm text-[var(--color-text-200)] opacity-60">
                    {{ apt.department }} · {{ apt.doctor }}
                  </div>
                </div>
              </div>
              <span
                class="rounded-full px-3 py-1 text-xs"
                :class="
                  apt.status === 'upcoming'
                    ? 'bg-amber-500/10 text-amber-500'
                    : 'bg-emerald-500/10 text-emerald-500'
                "
              >
                {{ getStatusText(apt.status) }}
              </span>
            </div>
            <div class="mt-4 flex gap-2">
              <button
                class="flex-1 rounded-lg bg-[var(--color-primary-100)]/10 py-2 text-sm font-medium text-[var(--color-primary-100)]"
              >
                {{ locale === 'zh' ? '查看详情' : 'View Details' }}
              </button>
              <button
                class="flex-1 rounded-lg bg-[var(--color-text-100)]/5 py-2 text-sm font-medium text-[var(--color-text-100)]"
              >
                {{ locale === 'zh' ? '取消预约' : 'Cancel' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 健康档案标签页 -->
      <div v-if="activeTab === 'health'" class="mica-card island-padding">
        <div class="mb-4 flex items-center justify-between">
          <h3 class="text-lg font-bold text-[var(--color-text-100)]">
            {{ locale === 'zh' ? '健康档案' : 'Health Records' }}
          </h3>
          <button class="btn-main px-4 py-2 text-sm">
            {{ locale === 'zh' ? '上传报告' : 'Upload Report' }}
          </button>
        </div>
        <div class="space-y-4">
          <div
            v-for="record in healthRecords"
            :key="record.id"
            class="flex items-center justify-between rounded-xl border border-[var(--color-text-100)]/10 bg-[var(--color-text-100)]/5 p-4"
          >
            <div class="flex items-center gap-4">
              <div
                class="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-primary-100)]/10 text-2xl"
              >
                📄
              </div>
              <div>
                <div class="text-lg font-bold text-[var(--color-text-100)]">
                  {{ record.type }}
                </div>
                <div class="text-sm text-[var(--color-text-200)] opacity-60">
                  {{ record.hospital }}
                </div>
                <div class="text-xs text-[var(--color-text-200)] opacity-40">
                  {{ record.items }}
                </div>
              </div>
            </div>
            <div class="text-right">
              <div class="text-sm text-[var(--color-text-200)] opacity-60">
                {{ record.date }}
              </div>
              <span
                class="mt-2 inline-block rounded-full px-3 py-1 text-xs"
                :class="
                  record.status === 'normal'
                    ? 'bg-emerald-500/10 text-emerald-500'
                    : 'bg-amber-500/10 text-amber-500'
                "
              >
                {{ getStatusText(record.status) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 编辑资料弹窗 -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="isEditingProfile"
          class="fixed inset-0 z-[100] flex items-center justify-center p-4"
        >
          <div
            class="absolute inset-0 bg-black/40 backdrop-blur-md"
            @click="isEditingProfile = false"
          ></div>
          <div
            class="relative z-10 w-full max-w-md rounded-[28px] border border-[var(--color-text-100)]/10 bg-[var(--color-bg-100)] p-6 shadow-2xl"
          >
            <h3 class="mb-6 text-xl font-bold text-[var(--color-text-100)]">
              {{ locale === 'zh' ? '编辑个人资料' : 'Edit Profile' }}
            </h3>
            <div class="space-y-4">
              <div>
                <label class="mb-2 block text-sm text-[var(--color-text-200)]">
                  {{ locale === 'zh' ? '昵称' : 'Nickname' }}
                </label>
                <input
                  v-model="editForm.nickname"
                  type="text"
                  class="w-full rounded-xl border border-[var(--color-text-100)]/10 bg-[var(--color-text-100)]/5 px-4 py-3 text-[var(--color-text-100)] outline-none focus:border-[var(--color-primary-100)]"
                />
              </div>
              <div>
                <label class="mb-2 block text-sm text-[var(--color-text-200)]">
                  {{ locale === 'zh' ? '头像URL' : 'Avatar URL' }}
                </label>
                <input
                  v-model="editForm.avatar"
                  type="text"
                  :placeholder="
                    locale === 'zh' ? '输入图片URL' : 'Enter image URL'
                  "
                  class="w-full rounded-xl border border-[var(--color-text-100)]/10 bg-[var(--color-text-100)]/5 px-4 py-3 text-[var(--color-text-100)] outline-none focus:border-[var(--color-primary-100)]"
                />
              </div>
            </div>
            <div class="mt-6 flex gap-3">
              <button
                class="flex-1 rounded-xl bg-[var(--color-text-100)]/5 py-3 text-sm font-medium text-[var(--color-text-100)]"
                @click="isEditingProfile = false"
              >
                {{ locale === 'zh' ? '取消' : 'Cancel' }}
              </button>
              <button
                class="flex-1 rounded-xl bg-[var(--color-primary-100)] py-3 text-sm font-medium text-white"
                @click="saveProfile"
              >
                {{ locale === 'zh' ? '保存' : 'Save' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- 安全设置弹窗 -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="isEditingSecurity"
          class="fixed inset-0 z-[100] flex items-center justify-center p-4"
        >
          <div
            class="absolute inset-0 bg-black/40 backdrop-blur-md"
            @click="isEditingSecurity = false"
          ></div>
          <div
            class="relative z-10 w-full max-w-md rounded-[28px] border border-[var(--color-text-100)]/10 bg-[var(--color-bg-100)] p-6 shadow-2xl"
          >
            <h3 class="mb-6 text-xl font-bold text-[var(--color-text-100)]">
              {{ locale === 'zh' ? '安全设置' : 'Security Settings' }}
            </h3>
            <div class="space-y-4">
              <div>
                <label class="mb-2 block text-sm text-[var(--color-text-200)]">
                  {{ locale === 'zh' ? '密保手机' : 'Security Phone' }}
                </label>
                <input
                  v-model="securityForm.securityPhone"
                  type="tel"
                  class="w-full rounded-xl border border-[var(--color-text-100)]/10 bg-[var(--color-text-100)]/5 px-4 py-3 text-[var(--color-text-100)] outline-none focus:border-[var(--color-primary-100)]"
                />
              </div>
              <div>
                <label class="mb-2 block text-sm text-[var(--color-text-200)]">
                  {{ locale === 'zh' ? '密保邮箱' : 'Security Email' }}
                </label>
                <input
                  v-model="securityForm.securityEmail"
                  type="email"
                  :placeholder="
                    locale === 'zh' ? '输入邮箱地址' : 'Enter email address'
                  "
                  class="w-full rounded-xl border border-[var(--color-text-100)]/10 bg-[var(--color-text-100)]/5 px-4 py-3 text-[var(--color-text-100)] outline-none focus:border-[var(--color-primary-100)]"
                />
              </div>
            </div>
            <div class="mt-6 flex gap-3">
              <button
                class="flex-1 rounded-xl bg-[var(--color-text-100)]/5 py-3 text-sm font-medium text-[var(--color-text-100)]"
                @click="isEditingSecurity = false"
              >
                {{ locale === 'zh' ? '取消' : 'Cancel' }}
              </button>
              <button
                class="flex-1 rounded-xl bg-[var(--color-primary-100)] py-3 text-sm font-medium text-white"
                @click="saveSecurity"
              >
                {{ locale === 'zh' ? '保存' : 'Save' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- 修改密码弹窗 -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="isEditingPassword"
          class="fixed inset-0 z-[100] flex items-center justify-center p-4"
        >
          <div
            class="absolute inset-0 bg-black/40 backdrop-blur-md"
            @click="isEditingPassword = false"
          ></div>
          <div
            class="relative z-10 w-full max-w-md rounded-[28px] border border-[var(--color-text-100)]/10 bg-[var(--color-bg-100)] p-6 shadow-2xl"
          >
            <h3 class="mb-6 text-xl font-bold text-[var(--color-text-100)]">
              {{ locale === 'zh' ? '修改密码' : 'Change Password' }}
            </h3>
            <div class="space-y-4">
              <div>
                <label class="mb-2 block text-sm text-[var(--color-text-200)]">
                  {{ locale === 'zh' ? '原密码' : 'Current Password' }}
                </label>
                <input
                  v-model="passwordForm.oldPassword"
                  type="password"
                  class="w-full rounded-xl border border-[var(--color-text-100)]/10 bg-[var(--color-text-100)]/5 px-4 py-3 text-[var(--color-text-100)] outline-none focus:border-[var(--color-primary-100)]"
                />
              </div>
              <div>
                <label class="mb-2 block text-sm text-[var(--color-text-200)]">
                  {{ locale === 'zh' ? '新密码' : 'New Password' }}
                </label>
                <input
                  v-model="passwordForm.newPassword"
                  type="password"
                  class="w-full rounded-xl border border-[var(--color-text-100)]/10 bg-[var(--color-text-100)]/5 px-4 py-3 text-[var(--color-text-100)] outline-none focus:border-[var(--color-primary-100)]"
                />
              </div>
              <div>
                <label class="mb-2 block text-sm text-[var(--color-text-200)]">
                  {{ locale === 'zh' ? '确认新密码' : 'Confirm New Password' }}
                </label>
                <input
                  v-model="passwordForm.confirmPassword"
                  type="password"
                  class="w-full rounded-xl border border-[var(--color-text-100)]/10 bg-[var(--color-text-100)]/5 px-4 py-3 text-[var(--color-text-100)] outline-none focus:border-[var(--color-primary-100)]"
                />
              </div>
            </div>
            <div class="mt-6 flex gap-3">
              <button
                class="flex-1 rounded-xl bg-[var(--color-text-100)]/5 py-3 text-sm font-medium text-[var(--color-text-100)]"
                @click="isEditingPassword = false"
              >
                {{ locale === 'zh' ? '取消' : 'Cancel' }}
              </button>
              <button
                class="flex-1 rounded-xl bg-[var(--color-primary-100)] py-3 text-sm font-medium text-white"
                @click="savePassword"
              >
                {{ locale === 'zh' ? '保存' : 'Save' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.profile-wrapper {
  width: 100%;
  padding-top: 24px;
  padding-bottom: 40px;
  background-color: var(--color-bg-100);
}

.main-content {
  width: 100%;
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 16px;
}

.mica-card {
  position: relative;
  background: rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(24px) saturate(1.8);
  -webkit-backdrop-filter: blur(24px) saturate(1.8);
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 28px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.03);
}

.dark .mica-card {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 16px 50px rgba(0, 0, 0, 0.2);
}

.island-padding {
  padding: 1.5rem;
}

.btn-main {
  background: var(--color-primary-100);
  color: white;
  border-radius: 16px;
  font-weight: bold;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
}

.btn-main:hover {
  background: var(--color-primary-200);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(255, 107, 107, 0.35);
}

.btn-sub {
  background: var(--color-bg-200);
  color: var(--color-text-100);
  border-radius: 16px;
  font-weight: bold;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(127, 127, 127, 0.1);
}

.dark .btn-sub {
  background: rgba(255, 255, 255, 0.05);
}

.btn-sub:hover {
  background: var(--color-bg-300);
  transform: translateY(-2px);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
