<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from '@/composables/useI18n'

const { t, currentLang } = useI18n()

// ============================================
// 类型定义
// ============================================
type ViewMode = 'month' | 'week'

interface TimePeriod {
  time: string
  label: string
  maxPatients: number
  bookedPatients: number
  price: number
  status: 'available' | 'full' | 'closed'
}

interface ScheduleSlot {
  status: 'available' | 'full' | 'off' | 'no-schedule'
  maxPatients: number
  bookedPatients: number
  price: number
  periods: TimePeriod[]
}

interface DoctorSchedule {
  date: string // YYYY-MM-DD
  morning: ScheduleSlot
  afternoon: ScheduleSlot
}

interface Doctor {
  id: string
  name: string
  title: string
  department: string
  tags: string[]
  avatar?: string
  specialty?: string
  schedule: DoctorSchedule[]
}

interface Hospital {
  id: string
  name: string
  address: string
  phone: string
  website: string
  departments: string[]
}

// ============================================
// 医院数据 - 响应式国际化
// ============================================
const hospitals = computed<Hospital[]>(() => [
  {
    id: '1',
    name: t('appointment.hospitals.huashan.name'),
    address: t('appointment.hospitals.huashan.address'),
    phone: '021-52889999',
    website: 'https://www.huashan.org.cn',
    departments: [
      t('appointment.departmentList.neurology'),
      t('appointment.departmentList.cardiology'),
      t('appointment.departmentList.dermatology'),
      t('appointment.departmentList.orthopedic'),
      t('appointment.departmentList.generalSurgery'),
      t('appointment.departmentList.gastroenterology'),
      t('appointment.departmentList.respiratory'),
      t('appointment.departmentList.nephrology'),
    ],
  },
  {
    id: '2',
    name: t('appointment.hospitals.ruijin.name'),
    address: t('appointment.hospitals.ruijin.address'),
    phone: '021-64370045',
    website: 'https://www.rjh.com.cn',
    departments: [
      t('appointment.departmentList.cardiology'),
      t('appointment.departmentList.gastroenterology'),
      t('appointment.departmentList.endocrinology'),
      t('appointment.departmentList.respiratory'),
      t('appointment.departmentList.obstetrics'),
      t('appointment.departmentList.gynecology'),
      t('appointment.departmentList.generalSurgery'),
      t('appointment.departmentList.neurosurgery'),
      t('appointment.departmentList.orthopedic'),
    ],
  },
  {
    id: '3',
    name: t('appointment.hospitals.xinhua.name'),
    address: t('appointment.hospitals.xinhua.address'),
    phone: '021-25078999',
    website: 'https://www.xinhua.com.cn',
    departments: [
      t('appointment.departmentList.pediatrics'),
      t('appointment.departmentList.cardiology'),
      t('appointment.departmentList.neurology'),
      t('appointment.departmentList.orthopedic'),
      t('appointment.departmentList.ophthalmology'),
      t('appointment.departmentList.ent'),
      t('appointment.departmentList.stomatology'),
      t('appointment.departmentList.dermatology'),
      t('appointment.departmentList.oncology'),
    ],
  },
  {
    id: '4',
    name: t('appointment.hospitals.zhongshan.name'),
    address: t('appointment.hospitals.zhongshan.address'),
    phone: '021-64041990',
    website: 'https://www.zs-hospital.sh.cn',
    departments: [
      t('appointment.departmentList.cardiology'),
      t('appointment.departmentList.cardiacSurgery'),
      t('appointment.departmentList.gastroenterology'),
      t('appointment.departmentList.respiratory'),
      t('appointment.departmentList.generalSurgery'),
      t('appointment.departmentList.orthopedic'),
      t('appointment.departmentList.neurosurgery'),
      t('appointment.departmentList.ophthalmology'),
    ],
  },
  {
    id: '5',
    name: t('appointment.hospitals.changzheng.name'),
    address: t('appointment.hospitals.changzheng.address'),
    phone: '021-81886999',
    website: 'https://www.smmu.edu.cn',
    departments: [
      t('appointment.departmentList.orthopedic'),
      t('appointment.departmentList.neurosurgery'),
      t('appointment.departmentList.cardiacSurgery'),
      t('appointment.departmentList.generalSurgery'),
      t('appointment.departmentList.ophthalmology'),
      t('appointment.departmentList.ent'),
      t('appointment.departmentList.stomatology'),
      t('appointment.departmentList.oncology'),
    ],
  },
])

// ============================================
// 状态控制
// ============================================
const selectedHospitalIndex = ref<number>(0)
const selectedHospital = computed<Hospital>(() => {
  return (hospitals.value[selectedHospitalIndex.value] ?? hospitals.value[0])!
})
const selectedDepartment = ref<string>('')
const selectedDoctor = ref<string>('')
const viewMode = ref<ViewMode>('week')
const currentDate = ref<Date>(new Date())

// 初始化科室选择
selectedDepartment.value = selectedHospital.value.departments[0] ?? ''

// 监听医院变化，更新科室选择
watch(
  () => selectedHospital.value,
  (newHospital) => {
    selectedDepartment.value = newHospital.departments[0] ?? ''
    selectedDoctor.value = ''
  },
)

// 监听语言变化，更新科室选择
watch(currentLang, () => {
  selectedDepartment.value = selectedHospital.value.departments[0] ?? ''
  selectedDoctor.value = ''
})

// ============================================
// 日期工具函数
// ============================================
const formatDate = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const getMonthDays = (year: number, month: number): number => {
  return new Date(year, month + 1, 0).getDate()
}

const getFirstDayOfMonth = (year: number, month: number): number => {
  return new Date(year, month, 1).getDay()
}

const getWeekStart = (date: Date): Date => {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  return new Date(d.setDate(diff))
}

const addDays = (date: Date, days: number): Date => {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

const isSameDay = (d1: Date, d2: Date): boolean => {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  )
}

// ============================================
// 生成时段数据 - 每个时段最多10人
// ============================================
const generateTimePeriods = (
  isMorning: boolean,
  basePrice: number,
  seed: number,
): TimePeriod[] => {
  const periods: TimePeriod[] = []
  const times = isMorning
    ? ['8:00-9:00', '9:00-10:00', '10:00-11:00', '11:00-12:00']
    : ['14:00-15:00', '15:00-16:00', '16:00-17:00', '17:00-18:00']

  times.forEach((time, idx) => {
    const slotSeed = seed + idx
    const maxPatients = 10
    const bookedPatients = Math.floor(
      Math.random() * maxPatients * (slotSeed % 3 === 0 ? 0.9 : 0.5),
    )

    periods.push({
      time,
      label: isMorning
        ? t('appointment.timeSlot.morning')
        : t('appointment.timeSlot.afternoon'),
      maxPatients,
      bookedPatients,
      price: basePrice,
      status: bookedPatients >= maxPatients ? 'full' : 'available',
    })
  })

  return periods
}

// ============================================
// 医生数据（模拟）
// ============================================
const generateMockSchedule = (doctorId: string): DoctorSchedule[] => {
  const schedules: DoctorSchedule[] = []
  const today = new Date()

  // 生成未来6个月的排班
  for (let i = 0; i < 180; i++) {
    const date = addDays(today, i)
    const dateStr = formatDate(date)
    const dayOfWeek = date.getDay()

    // 周末休息
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      schedules.push({
        date: dateStr,
        morning: {
          status: 'off',
          maxPatients: 0,
          bookedPatients: 0,
          price: 0,
          periods: [],
        },
        afternoon: {
          status: 'off',
          maxPatients: 0,
          bookedPatients: 0,
          price: 0,
          periods: [],
        },
      })
      continue
    }

    // 随机生成排班
    const seed = doctorId.charCodeAt(0) + i
    const hasMorning = seed % 3 !== 0
    const hasAfternoon = seed % 4 !== 0
    const basePrice = 50 + (seed % 5) * 20

    const morningPeriods = hasMorning
      ? generateTimePeriods(true, basePrice, seed)
      : []
    const afternoonPeriods = hasAfternoon
      ? generateTimePeriods(false, basePrice, seed + 100)
      : []

    schedules.push({
      date: dateStr,
      morning: hasMorning
        ? {
            status: morningPeriods.every((p) => p.status === 'full')
              ? 'full'
              : 'available',
            maxPatients: morningPeriods.reduce(
              (sum, p) => sum + p.maxPatients,
              0,
            ),
            bookedPatients: morningPeriods.reduce(
              (sum, p) => sum + p.bookedPatients,
              0,
            ),
            price: basePrice,
            periods: morningPeriods,
          }
        : {
            status: 'no-schedule',
            maxPatients: 0,
            bookedPatients: 0,
            price: 0,
            periods: [],
          },
      afternoon: hasAfternoon
        ? {
            status: afternoonPeriods.every((p) => p.status === 'full')
              ? 'full'
              : 'available',
            maxPatients: afternoonPeriods.reduce(
              (sum, p) => sum + p.maxPatients,
              0,
            ),
            bookedPatients: afternoonPeriods.reduce(
              (sum, p) => sum + p.bookedPatients,
              0,
            ),
            price: basePrice,
            periods: afternoonPeriods,
          }
        : {
            status: 'no-schedule',
            maxPatients: 0,
            bookedPatients: 0,
            price: 0,
            periods: [],
          },
    })
  }

  return schedules
}

// 医生姓名库
const doctorNames = [
  '张和民',
  '夏淳珉',
  '王建国',
  '陈晓明',
  '刘芳',
  '赵强',
  '孙伟',
  '周敏',
  '吴刚',
  '郑华',
  '钱进',
  '冯磊',
  '陈永浩',
  '杨帆',
  '黄磊',
  '林峰',
  '徐明',
  '马云',
  '朱红',
  '胡军',
  '郭明',
  '何丽',
  '高飞',
  '梁杰',
  '宋文',
  '唐勇',
  '韩冰',
  '曹阳',
  '彭亮',
  '曾华',
  '张子轩',
  '王梓涵',
  '陈俊杰',
  '刘宇航',
  '赵子墨',
  '孙浩然',
  '周子睿',
  '吴雨泽',
  '郑宇轩',
  '钱思远',
  '冯嘉树',
  '陈一鸣',
  '杨皓宇',
  '黄梓豪',
  '林沐阳',
  '徐景行',
  '马睿哲',
  '朱辰逸',
  '胡景铄',
  '郭昱辰',
  '何沐宸',
  '高翊宸',
  '梁昱珩',
  '宋承宇',
  '唐梓睿',
  '韩沐言',
  '曹昱霖',
  '彭翊然',
  '曾景淮',
  '董沐瑶',
  '许嘉佑',
  '邓梓轩',
  '沈浩宇',
  '傅景宸',
  '曾子骞',
  '彭昱畅',
  '苏沐晴',
  '卢思睿',
  '蒋承泽',
  '蔡景行',
  '贾翊宸',
  '丁梓豪',
  '魏宇轩',
  '薛景铄',
  '叶沐阳',
  '阎承宇',
  '潘昱辰',
  '杜梓睿',
  '戴景淮',
  '夏沐言',
  '范昱霖',
  '方翊然',
  '金景宸',
  '郝沐瑶',
  '孔嘉佑',
  '白梓轩',
  '崔浩宇',
  '康景行',
  '严子骞',
  '温昱畅',
  '安沐晴',
  '齐思睿',
  '倪承泽',
  '庄景铄',
  '章沐阳',
  '鲁承宇',
  '乔昱辰',
  '柳梓睿',
  '齐景淮',
  '向沐言',
  '祝昱霖',
  '管翊然',
  '姜景宸',
  '费沐瑶',
  '盛嘉佑',
  '毕梓轩',
  '耿浩宇',
  '聂景行',
  '焦子骞',
  '纪昱畅',
  '舒沐晴',
  '阮思睿',
  '柯承泽',
  '成景铄',
  '华沐阳',
  '邹承宇',
  '简昱辰',
  '饶梓睿',
  '解景淮',
  '应沐言',
  '项昱霖',
  '樊翊然',
  '苗景宸',
  '凤沐瑶',
  '花嘉佑',
  '方梓轩',
  '俞浩宇',
  '任景行',
  '袁子骞',
  '柳昱畅',
]

// 职称列表 - 响应式国际化
const titles = computed(() => [
  t('appointment.doctorTitles.chief'),
  t('appointment.doctorTitles.associateChief'),
  t('appointment.doctorTitles.attending'),
  t('appointment.doctorTitles.resident'),
])

// 标签库 - 响应式国际化
const tagPool = computed(() => [
  t('appointment.tags.expert'),
  t('appointment.tags.stateAllowance'),
  t('appointment.tags.professor'),
  t('appointment.tags.doctoralSupervisor'),
  t('appointment.tags.excellent'),
  t('appointment.tags.youngExpert'),
])

// 专长库 - 响应式国际化
const specialties = computed(() => [
  t('appointment.specialties.respiratory'),
  t('appointment.specialties.digestive'),
  t('appointment.specialties.coronary'),
  t('appointment.specialties.pediatrics'),
  t('appointment.specialties.gynecology'),
  t('appointment.specialties.orthopedic'),
  t('appointment.specialties.stroke'),
  t('appointment.specialties.kidney'),
  t('appointment.specialties.oncology'),
  t('appointment.specialties.diabetes'),
])

// 生成医生数据
const generateDoctors = (): Doctor[] => {
  const doctors: Doctor[] = []
  let doctorId = 1

  hospitals.value.forEach((hospital) => {
    hospital.departments.forEach((dept) => {
      // 每个科室生成3-6个医生
      const doctorCount = 3 + Math.floor(Math.random() * 4)

      for (let i = 0; i < doctorCount; i++) {
        const name = doctorNames[(doctorId - 1) % doctorNames.length] ?? '医生'
        const title =
          titles.value[Math.floor(Math.random() * titles.value.length)] ?? ''
        const tags: string[] = []
        const tagCount = 1 + Math.floor(Math.random() * 3)
        for (let t = 0; t < tagCount; t++) {
          const tag =
            tagPool.value[Math.floor(Math.random() * tagPool.value.length)]
          if (tag && !tags.includes(tag)) tags.push(tag)
        }

        doctors.push({
          id: `d${doctorId}`,
          name,
          title,
          department: dept,
          tags,
          specialty:
            specialties.value[
              Math.floor(Math.random() * specialties.value.length)
            ] ?? '',
          schedule: generateMockSchedule(`d${doctorId}`),
        })

        doctorId++
      }
    })
  })

  return doctors
}

const allDoctors = computed(() => generateDoctors())

// 根据科室筛选医生
const departmentDoctors = computed(() => {
  return allDoctors.value.filter(
    (d) => d.department === selectedDepartment.value,
  )
})

// 当前选中的医生
const currentDoctor = computed(() => {
  if (!selectedDoctor.value) return null
  return allDoctors.value.find((d) => d.id === selectedDoctor.value) || null
})

// ============================================
// 月份视图计算
// ============================================
const calendarDays = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  const daysInMonth = getMonthDays(year, month)
  const firstDay = getFirstDayOfMonth(year, month)

  const days: Array<{
    date: Date
    isCurrentMonth: boolean
    hasSchedule: boolean
    scheduleCount: number
  }> = []

  // 上个月的日期
  const prevMonthDays = getMonthDays(year, month - 1)
  for (let i = firstDay - 1; i >= 0; i--) {
    days.push({
      date: new Date(year, month - 1, prevMonthDays - i),
      isCurrentMonth: false,
      hasSchedule: false,
      scheduleCount: 0,
    })
  }

  // 当前月的日期
  const doctor = currentDoctor.value
  for (let i = 1; i <= daysInMonth; i++) {
    const date = new Date(year, month, i)
    let hasSchedule = false
    let scheduleCount = 0

    if (doctor) {
      const schedule = doctor.schedule.find((s) => s.date === formatDate(date))
      if (schedule) {
        hasSchedule =
          (schedule.morning.status !== 'off' &&
            schedule.morning.status !== 'no-schedule') ||
          (schedule.afternoon.status !== 'off' &&
            schedule.afternoon.status !== 'no-schedule')
        scheduleCount =
          (schedule.morning.status === 'available' ||
          schedule.morning.status === 'full'
            ? 1
            : 0) +
          (schedule.afternoon.status === 'available' ||
          schedule.afternoon.status === 'full'
            ? 1
            : 0)
      }
    }

    days.push({
      date,
      isCurrentMonth: true,
      hasSchedule,
      scheduleCount,
    })
  }

  // 下个月的日期
  const remainingDays = 42 - days.length
  for (let i = 1; i <= remainingDays; i++) {
    days.push({
      date: new Date(year, month + 1, i),
      isCurrentMonth: false,
      hasSchedule: false,
      scheduleCount: 0,
    })
  }

  return days
})

// ============================================
// 星期视图计算
// ============================================
const weekDays = computed(() => {
  const start = getWeekStart(currentDate.value)
  const days: Array<{
    date: Date
    dateStr: string
    dayName: string
    dayNum: string
  }> = []

  for (let i = 0; i < 7; i++) {
    const date = addDays(start, i)
    days.push({
      date,
      dateStr: formatDate(date),
      dayName: t('appointment.weekDays')[i],
      dayNum: `${date.getMonth() + 1}-${date.getDate()}`,
    })
  }

  return days
})

// 当前周范围显示
const currentWeekRange = computed(() => {
  const start = getWeekStart(currentDate.value)
  const end = addDays(start, 6)
  const startMonth = start.getMonth() + 1
  const startDay = start.getDate()
  const endMonth = end.getMonth() + 1
  const endDay = end.getDate()

  if (startMonth === endMonth) {
    return `${startMonth}月${startDay}日-${endDay}日`
  }
  return `${startMonth}月${startDay}日-${endMonth}月${endDay}日`
})

const weekScheduleData = computed(() => {
  if (!currentDoctor.value) return []

  return weekDays.value.map((day) => {
    const schedule = currentDoctor.value!.schedule.find(
      (s) => s.date === day.dateStr,
    )
    return {
      ...day,
      schedule: schedule || {
        date: day.dateStr,
        morning: {
          status: 'no-schedule',
          maxPatients: 0,
          bookedPatients: 0,
          price: 0,
          periods: [],
        },
        afternoon: {
          status: 'no-schedule',
          maxPatients: 0,
          bookedPatients: 0,
          price: 0,
          periods: [],
        },
      },
    }
  })
})

// ============================================
// 导航函数
// ============================================
const prevMonth = () => {
  currentDate.value = new Date(
    currentDate.value.getFullYear(),
    currentDate.value.getMonth() - 1,
    1,
  )
}

const nextMonth = () => {
  currentDate.value = new Date(
    currentDate.value.getFullYear(),
    currentDate.value.getMonth() + 1,
    1,
  )
}

const prevWeek = () => {
  currentDate.value = addDays(currentDate.value, -7)
}

const nextWeek = () => {
  currentDate.value = addDays(currentDate.value, 7)
}

const goToToday = () => {
  currentDate.value = new Date()
}

const selectDate = (date: Date) => {
  currentDate.value = date
  viewMode.value = 'week'
}

// ============================================
// Hover处理 - 记录当前hover的时段
// ============================================
const hoveredSlot = ref<{ date: string; isMorning: boolean } | null>(null)

const handleSlotHover = (
  date: string,
  isMorning: boolean,
  slot: ScheduleSlot,
) => {
  if (
    slot.status === 'off' ||
    slot.status === 'no-schedule' ||
    slot.periods.length === 0
  )
    return
  hoveredSlot.value = { date, isMorning }
}

const handleSlotLeave = () => {
  hoveredSlot.value = null
}

const isSlotHovered = (date: string, isMorning: boolean): boolean => {
  return (
    hoveredSlot.value?.date === date &&
    hoveredSlot.value?.isMorning === isMorning
  )
}

// ============================================
// 工具函数
// ============================================
const getBookingPercentage = (slot: ScheduleSlot): number => {
  if (slot.maxPatients === 0) return 0
  return Math.round((slot.bookedPatients / slot.maxPatients) * 100)
}

const getSlotColorClass = (slot: ScheduleSlot): string => {
  if (slot.status === 'off' || slot.status === 'no-schedule')
    return 'bg-gray-200 dark:bg-gray-700/50'
  if (slot.status === 'full')
    return 'bg-red-200 dark:bg-red-900/40 border-red-400'

  const percentage = getBookingPercentage(slot)
  if (percentage >= 80)
    return 'bg-orange-200 dark:bg-orange-900/40 border-orange-400'
  if (percentage >= 50)
    return 'bg-yellow-200 dark:bg-yellow-900/40 border-yellow-400'
  return 'bg-green-200 dark:bg-green-900/40 border-green-400'
}

const getMonthDayColorClass = (day: {
  hasSchedule: boolean
  scheduleCount: number
  isCurrentMonth: boolean
}): string => {
  if (!day.isCurrentMonth) return 'text-gray-300 dark:text-gray-600'
  if (!day.hasSchedule) return ''

  if (day.scheduleCount >= 2) return 'bg-[var(--color-primary-100)] text-white'
  return 'bg-[var(--color-primary-100)]/50 text-white'
}

// 医院通知数据 - 响应式国际化
const notifications = computed(() => [
  {
    id: 1,
    type: currentLang.value === 'zh' ? '装修' : 'Renovation',
    content:
      currentLang.value === 'zh'
        ? '由于二楼装修，原二楼注射室业务临时迁移至一楼急诊治疗室。'
        : 'Due to renovation on the 2nd floor, the injection room has temporarily moved to the 1st floor emergency treatment room.',
    date: '2026-03-15',
  },
  {
    id: 2,
    type: currentLang.value === 'zh' ? '节假日' : 'Holiday',
    content:
      currentLang.value === 'zh'
        ? '清明节期间（4月4日-6日），门诊正常开诊，急诊24小时值班。'
        : 'During Qingming Festival (Apr 4-6), outpatient clinic operates normally, emergency 24/7.',
    date: '2026-03-18',
  },
  {
    id: 3,
    type: currentLang.value === 'zh' ? '动态' : 'News',
    content:
      currentLang.value === 'zh'
        ? '我院新引进第四代达芬奇手术机器人，现已正式投入使用。'
        : 'Our hospital has introduced the 4th generation Da Vinci surgical robot, now in use.',
    date: '2026-03-10',
  },
])
</script>

<template>
  <div class="appointment-page">
    <div
      class="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 py-6 lg:flex-row"
    >
      <main class="flex-1 space-y-6">
        <!-- 医院选择 -->
        <!-- 医院选择 -->
        <section class="mica-card island-padding">
          <div class="flex flex-col gap-4">
            <div class="flex items-center gap-2">
              <span class="text-2xl">🏥</span>
              <h2 class="text-lg font-bold">
                {{ t('appointment.selectHospital') }}
              </h2>
            </div>

            <div class="flex flex-wrap gap-3">
              <button
                v-for="(hospital, index) in hospitals"
                :key="hospital.id"
                @click="selectedHospitalIndex = index"
                :class="[
                  'rounded-xl border px-4 py-2 text-sm font-medium transition-all',
                  selectedHospital.id === hospital.id
                    ? 'border-[var(--color-primary-100)] bg-[var(--color-primary-100)] text-white shadow-lg'
                    : 'border-gray-200 bg-white/50 hover:border-[var(--color-primary-100)]/50 dark:border-white/10 dark:bg-white/5',
                ]"
              >
                {{ hospital.name }}
              </button>
            </div>

            <!-- 医院信息 -->
            <div
              class="mt-2 rounded-xl border border-gray-200/50 bg-white/30 p-4 dark:border-white/10 dark:bg-white/5"
            >
              <div class="flex flex-col gap-4 md:flex-row md:items-center">
                <div class="flex-1">
                  <h3 class="mb-1 text-lg font-bold">
                    {{ selectedHospital.name }}
                  </h3>
                  <p class="flex items-center gap-1 text-sm opacity-60">
                    <span>📍</span> {{ selectedHospital.address }}
                  </p>
                </div>
                <div class="flex flex-wrap gap-3">
                  <a
                    :href="selectedHospital.website"
                    target="_blank"
                    class="flex items-center gap-1 rounded-lg bg-[var(--color-primary-100)]/10 px-3 py-1.5 text-sm text-[var(--color-primary-100)] transition-all hover:bg-[var(--color-primary-100)]/20"
                  >
                    <span>🌐</span> {{ t('appointment.hospitalInfo') }}
                  </a>
                  <a
                    :href="`tel:${selectedHospital.phone}`"
                    class="flex items-center gap-1 rounded-lg bg-green-500/10 px-3 py-1.5 text-sm text-green-600 transition-all hover:bg-green-500/20 dark:text-green-400"
                  >
                    <span>📞</span> {{ selectedHospital.phone }}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 科室选择 -->
        <section class="mica-card island-padding">
          <div class="mb-4 flex items-center gap-2">
            <span class="text-xl">🩺</span>
            <h2 class="font-bold">{{ t('appointment.selectDepartment') }}</h2>
          </div>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="dept in selectedHospital.departments"
              :key="dept"
              @click="selectedDepartment = dept"
              :class="[
                'rounded-lg px-3 py-1.5 text-sm transition-all',
                selectedDepartment === dept
                  ? 'bg-[var(--color-primary-100)] text-white shadow-md'
                  : 'bg-white/30 hover:bg-white/50 dark:bg-white/5 dark:hover:bg-white/10',
              ]"
            >
              {{ dept }}
            </button>
          </div>
        </section>

        <!-- 医生选择 -->
        <section class="mica-card island-padding">
          <div class="mb-4 flex items-center gap-2">
            <span class="text-xl">👨‍⚕️</span>
            <h2 class="font-bold">{{ t('appointment.selectDoctor') }}</h2>
            <span class="ml-auto text-xs opacity-40"
              >{{ departmentDoctors.length }}
              {{ currentLang === 'zh' ? '位医生' : 'doctors' }}</span
            >
          </div>
          <div
            class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
          >
            <button
              v-for="doctor in departmentDoctors"
              :key="doctor.id"
              @click="selectedDoctor = doctor.id"
              :class="[
                'rounded-xl border p-3 text-left transition-all',
                selectedDoctor === doctor.id
                  ? 'border-[var(--color-primary-100)] bg-[var(--color-primary-100)]/10 shadow-md'
                  : 'border-transparent bg-white/30 hover:border-gray-200 dark:bg-white/5 dark:hover:border-white/10',
              ]"
            >
              <div class="text-sm font-bold">{{ doctor.name }}</div>
              <div class="text-xs opacity-60">{{ doctor.title }}</div>
              <div class="mt-1 flex flex-wrap gap-1">
                <span
                  v-for="tag in doctor.tags.slice(0, 2)"
                  :key="tag"
                  class="rounded bg-[var(--color-primary-100)]/20 px-1 py-0.5 text-[8px] text-[var(--color-primary-100)]"
                >
                  {{ tag }}
                </span>
              </div>
            </button>
          </div>
        </section>

        <!-- 排班表 - 仅选择医生后显示 -->
        <section v-if="currentDoctor" class="mica-card overflow-hidden">
          <!-- 头部 -->
          <header
            class="flex flex-col justify-between gap-4 border-b border-[var(--color-text-100)]/10 bg-[var(--color-text-100)]/5 p-5 sm:flex-row sm:items-center"
          >
            <div>
              <h2 class="text-lg font-bold">
                {{ selectedDepartment }} - {{ currentDoctor.name }}
                {{ currentDoctor.title }}
                {{ currentLang === 'zh' ? '排班表' : 'Schedule' }}
              </h2>
              <p v-if="currentDoctor.specialty" class="mt-1 text-xs opacity-50">
                {{ currentDoctor.specialty }}
              </p>
            </div>

            <div class="flex items-center gap-3">
              <!-- 视图切换 -->
              <div class="flex rounded-lg bg-white/30 p-1 dark:bg-white/5">
                <button
                  @click="viewMode = 'month'"
                  :class="[
                    'rounded px-3 py-1 text-sm transition-all',
                    viewMode === 'month'
                      ? 'bg-[var(--color-primary-100)] text-white'
                      : 'opacity-60',
                  ]"
                >
                  {{ t('appointment.viewMode.month') }}
                </button>
                <button
                  @click="viewMode = 'week'"
                  :class="[
                    'rounded px-3 py-1 text-sm transition-all',
                    viewMode === 'week'
                      ? 'bg-[var(--color-primary-100)] text-white'
                      : 'opacity-60',
                  ]"
                >
                  {{ t('appointment.viewMode.week') }}
                </button>
              </div>

              <!-- 导航按钮 -->
              <div class="flex items-center gap-1">
                <button
                  @click="viewMode === 'month' ? prevMonth() : prevWeek()"
                  class="rounded-lg p-1.5 transition-all hover:bg-white/30 dark:hover:bg-white/10"
                >
                  <svg
                    class="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>
                <button
                  @click="goToToday"
                  class="min-w-[100px] rounded-lg px-3 py-1.5 text-sm transition-all hover:bg-white/30 dark:hover:bg-white/10"
                  :title="t('appointment.selectDate')"
                >
                  {{
                    viewMode === 'week'
                      ? currentWeekRange
                      : `${currentDate.getMonth() + 1}${currentLang === 'zh' ? '月' : 'M'}`
                  }}
                </button>
                <button
                  @click="viewMode === 'month' ? nextMonth() : nextWeek()"
                  class="rounded-lg p-1.5 transition-all hover:bg-white/30 dark:hover:bg-white/10"
                >
                  <svg
                    class="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </header>

          <!-- 月份视图 -->
          <div v-if="viewMode === 'month'" class="p-4">
            <!-- 星期标题 -->
            <div class="mb-2 grid grid-cols-7 gap-1">
              <div
                v-for="(day, index) in currentLang === 'zh'
                  ? ['日', '一', '二', '三', '四', '五', '六']
                  : ['S', 'M', 'T', 'W', 'T', 'F', 'S']"
                :key="index"
                class="py-2 text-center text-xs font-bold opacity-40"
              >
                {{ day }}
              </div>
            </div>

            <!-- 日期网格 -->
            <div class="grid grid-cols-7 gap-1">
              <button
                v-for="(day, index) in calendarDays"
                :key="index"
                @click="selectDate(day.date)"
                :class="[
                  'flex aspect-square flex-col items-center justify-center rounded-xl p-1 text-sm transition-all',
                  getMonthDayColorClass(day),
                  isSameDay(day.date, new Date())
                    ? 'ring-2 ring-[var(--color-primary-100)]'
                    : '',
                ]"
              >
                <span class="font-medium">{{ day.date.getDate() }}</span>
                <span
                  v-if="day.hasSchedule && day.isCurrentMonth"
                  class="mt-0.5 text-[8px]"
                >
                  {{ t('appointment.status.available') }}
                </span>
              </button>
            </div>

            <!-- 图例 -->
            <div
              class="mt-4 flex flex-wrap gap-4 border-t border-[var(--color-text-100)]/10 pt-4 text-xs"
            >
              <span class="flex items-center gap-1">
                <span
                  class="h-3 w-3 rounded bg-[var(--color-primary-100)]"
                ></span>
                {{ currentLang === 'zh' ? '有排班' : 'Available' }}
              </span>
              <span class="flex items-center gap-1">
                <span
                  class="h-3 w-3 rounded bg-[var(--color-primary-100)]/50"
                ></span>
                {{ currentLang === 'zh' ? '号源较少' : 'Limited' }}
              </span>
            </div>
          </div>

          <!-- 星期视图 -->
          <div v-else class="p-4">
            <div class="grid min-h-[500px] grid-cols-7 gap-2">
              <div
                v-for="day in weekScheduleData"
                :key="day.dateStr"
                class="flex flex-col overflow-hidden rounded-xl border border-[var(--color-text-100)]/10"
                :class="
                  isSameDay(day.date, new Date())
                    ? 'ring-2 ring-[var(--color-primary-100)]'
                    : ''
                "
              >
                <!-- 日期头部 -->
                <div
                  class="shrink-0 bg-[var(--color-text-100)]/5 p-3 text-center"
                >
                  <div class="text-xs opacity-50">{{ day.dayName }}</div>
                  <div class="text-sm font-bold">{{ day.dayNum }}</div>
                </div>

                <!-- 上午 - 可hover显示时段详情 -->
                <div
                  class="relative flex-1 cursor-pointer overflow-hidden border-b border-[var(--color-text-100)]/5 p-0 transition-all"
                  :class="getSlotColorClass(day.schedule.morning)"
                  @mouseenter="
                    handleSlotHover(day.dateStr, true, day.schedule.morning)
                  "
                  @mouseleave="handleSlotLeave"
                >
                  <!-- 默认显示 -->
                  <div
                    v-if="!isSlotHovered(day.dateStr, true)"
                    class="flex h-full flex-col p-2"
                  >
                    <div class="mb-1 text-xs font-bold">
                      {{ t('appointment.timeSlot.morning') }}
                    </div>
                    <div
                      v-if="
                        day.schedule.morning.status !== 'no-schedule' &&
                        day.schedule.morning.status !== 'off'
                      "
                      class="flex flex-1 flex-col justify-center"
                    >
                      <div class="mb-0.5 text-[10px]">
                        <span
                          :class="
                            day.schedule.morning.status === 'full'
                              ? 'font-bold text-red-500'
                              : 'text-green-600 dark:text-green-400'
                          "
                        >
                          {{
                            day.schedule.morning.status === 'full'
                              ? t('appointment.status.full')
                              : t('appointment.status.available')
                          }}
                        </span>
                      </div>
                      <div class="text-[9px] opacity-60">
                        {{ day.schedule.morning.bookedPatients }}/{{
                          day.schedule.morning.maxPatients
                        }}{{ currentLang === 'zh' ? '人' : '' }}
                      </div>
                      <div
                        class="mt-0.5 text-[9px] text-[var(--color-primary-100)]"
                      >
                        ¥{{ day.schedule.morning.price }}
                      </div>
                    </div>
                    <div
                      v-else
                      class="flex h-full items-center justify-center text-[10px] opacity-30"
                    >
                      {{ t('appointment.status.noSchedule') }}
                    </div>
                  </div>
                  <!-- Hover显示时段详情 - 垂直铺满 -->
                  <div v-else class="flex h-full flex-col">
                    <div
                      v-for="period in day.schedule.morning.periods"
                      :key="period.time"
                      class="flex flex-1 flex-col items-center justify-center border-b border-white/30 p-1 last:border-b-0 dark:border-white/10"
                      :class="
                        period.status === 'full'
                          ? 'bg-red-100 dark:bg-red-800/60'
                          : 'bg-white/60 dark:bg-white/10'
                      "
                    >
                      <div class="text-[10px] font-bold">{{ period.time }}</div>
                      <div
                        class="mt-0.5 text-xs"
                        :class="
                          period.status === 'full'
                            ? 'font-bold text-red-600 dark:text-red-300'
                            : 'text-green-600 dark:text-green-400'
                        "
                      >
                        {{ period.bookedPatients }}/{{ period.maxPatients
                        }}{{ currentLang === 'zh' ? '人' : '' }}
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 下午 - 可hover显示时段详情 -->
                <div
                  class="relative flex-1 cursor-pointer overflow-hidden p-0 transition-all"
                  :class="getSlotColorClass(day.schedule.afternoon)"
                  @mouseenter="
                    handleSlotHover(day.dateStr, false, day.schedule.afternoon)
                  "
                  @mouseleave="handleSlotLeave"
                >
                  <!-- 默认显示 -->
                  <div
                    v-if="!isSlotHovered(day.dateStr, false)"
                    class="flex h-full flex-col p-2"
                  >
                    <div class="mb-1 text-xs font-bold">
                      {{ t('appointment.timeSlot.afternoon') }}
                    </div>
                    <div
                      v-if="
                        day.schedule.afternoon.status !== 'no-schedule' &&
                        day.schedule.afternoon.status !== 'off'
                      "
                      class="flex flex-1 flex-col justify-center"
                    >
                      <div class="mb-0.5 text-[10px]">
                        <span
                          :class="
                            day.schedule.afternoon.status === 'full'
                              ? 'font-bold text-red-500'
                              : 'text-green-600 dark:text-green-400'
                          "
                        >
                          {{
                            day.schedule.afternoon.status === 'full'
                              ? t('appointment.status.full')
                              : t('appointment.status.available')
                          }}
                        </span>
                      </div>
                      <div class="text-[9px] opacity-60">
                        {{ day.schedule.afternoon.bookedPatients }}/{{
                          day.schedule.afternoon.maxPatients
                        }}{{ currentLang === 'zh' ? '人' : '' }}
                      </div>
                      <div
                        class="mt-0.5 text-[9px] text-[var(--color-primary-100)]"
                      >
                        ¥{{ day.schedule.afternoon.price }}
                      </div>
                    </div>
                    <div
                      v-else
                      class="flex h-full items-center justify-center text-[10px] opacity-30"
                    >
                      无排班
                    </div>
                  </div>
                  <!-- Hover显示时段详情 - 垂直铺满 -->
                  <div v-else class="flex h-full flex-col">
                    <div
                      v-for="period in day.schedule.afternoon.periods"
                      :key="period.time"
                      class="flex flex-1 flex-col items-center justify-center border-b border-white/30 p-1 last:border-b-0 dark:border-white/10"
                      :class="
                        period.status === 'full'
                          ? 'bg-red-100 dark:bg-red-800/60'
                          : 'bg-white/60 dark:bg-white/10'
                      "
                    >
                      <div class="text-[10px] font-bold">{{ period.time }}</div>
                      <div
                        class="mt-0.5 text-xs"
                        :class="
                          period.status === 'full'
                            ? 'font-bold text-red-600 dark:text-red-300'
                            : 'text-green-600 dark:text-green-400'
                        "
                      >
                        {{ period.bookedPatients }}/{{ period.maxPatients
                        }}{{ currentLang === 'zh' ? '人' : '' }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 未选择医生时的提示 -->
        <section v-else class="mica-card island-padding py-12 text-center">
          <div class="mb-4 text-4xl">👨‍⚕️</div>
          <h3 class="mb-2 text-lg font-bold">
            {{ t('appointment.selectDoctor') }}
          </h3>
          <p class="text-sm opacity-50">
            {{
              currentLang === 'zh'
                ? '选择上方医生后可查看详细排班信息'
                : 'Select a doctor above to view schedule'
            }}
          </p>
        </section>

        <!-- 移动端医生详情 - 仅选择医生后显示在排班表下方 -->
        <section
          v-if="currentDoctor"
          class="mica-card island-padding lg:hidden"
        >
          <div class="flex items-center gap-3">
            <div
              class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--color-primary-100)] to-[var(--color-accent-200)] text-2xl"
            >
              👨‍⚕️
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2">
                <h4 class="font-bold">{{ currentDoctor.name }}</h4>
                <span class="text-xs opacity-60">{{
                  currentDoctor.title
                }}</span>
              </div>
              <p class="truncate text-xs opacity-50">
                {{ selectedHospital.name }} · {{ selectedDepartment }}
              </p>
              <div class="mt-1 flex flex-wrap gap-1">
                <span
                  v-for="tag in currentDoctor.tags.slice(0, 2)"
                  :key="tag"
                  class="rounded-full bg-[var(--color-primary-100)]/20 px-1.5 py-0.5 text-[9px] text-[var(--color-primary-100)]"
                >
                  {{ tag }}
                </span>
              </div>
            </div>
            <button
              class="shrink-0 rounded-xl bg-[var(--color-primary-100)] px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
            >
              {{ t('appointment.book') }}
            </button>
          </div>
          <div
            v-if="currentDoctor.specialty"
            class="mt-3 border-t border-[var(--color-text-100)]/10 pt-3"
          >
            <p class="text-xs leading-relaxed opacity-70">
              {{ currentDoctor.specialty }}
            </p>
          </div>
        </section>
      </main>

      <!-- 侧边栏 -->
      <aside class="w-full space-y-6 lg:w-[320px]">
        <!-- 医院公告 -->
        <section class="mica-card island-padding">
          <div class="mb-4 flex items-center justify-between">
            <h3 class="flex items-center gap-2 font-bold">
              <span class="text-lg text-[var(--color-primary-100)]">🔔</span>
              {{ currentLang === 'zh' ? '医院公告' : 'Hospital Notices' }}
            </h3>
            <span class="text-[10px] opacity-30">MORE</span>
          </div>

          <div class="space-y-4">
            <div v-for="note in notifications" :key="note.id" class="group">
              <div class="flex items-start gap-3">
                <span
                  :class="[
                    'mt-1 shrink-0 rounded px-1.5 py-0.5 text-[8px] font-bold',
                    note.type === '装修'
                      ? 'bg-orange-500 text-white'
                      : 'bg-[var(--color-accent-200)] text-white',
                  ]"
                >
                  {{ note.type }}
                </span>
                <p
                  class="text-xs leading-relaxed text-[var(--color-text-100)] opacity-80 transition-opacity group-hover:opacity-100"
                >
                  {{ note.content }}
                </p>
              </div>
              <div class="mt-2 ml-11 text-[9px] opacity-30">
                {{ note.date }}
              </div>
              <div
                v-if="note.id !== notifications.length"
                class="mt-4 border-b border-[var(--color-text-100)]/5"
              ></div>
            </div>
          </div>
        </section>

        <!-- 医生详情 - 仅选择医生后显示（桌面端） -->
        <section
          v-if="currentDoctor"
          class="mica-card island-padding hidden lg:block"
        >
          <div class="mb-4 flex items-center gap-2">
            <span class="text-xl">👨‍⚕️</span>
            <h3 class="font-bold">
              {{ currentLang === 'zh' ? '医生详情' : 'Doctor Info' }}
            </h3>
          </div>

          <div class="mb-4 text-center">
            <div
              class="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[var(--color-primary-100)] to-[var(--color-accent-200)] text-3xl"
            >
              👨‍⚕️
            </div>
            <h4 class="text-lg font-bold">{{ currentDoctor.name }}</h4>
            <p class="text-sm opacity-60">{{ currentDoctor.title }}</p>
            <div class="mt-2 flex flex-wrap justify-center gap-1">
              <span
                v-for="tag in currentDoctor.tags"
                :key="tag"
                class="rounded-full bg-[var(--color-primary-100)]/20 px-2 py-0.5 text-[10px] text-[var(--color-primary-100)]"
              >
                {{ tag }}
              </span>
            </div>
          </div>

          <div class="space-y-3 text-sm">
            <div class="flex items-start gap-2">
              <span class="shrink-0 opacity-40">{{
                currentLang === 'zh' ? '科室' : 'Dept'
              }}</span>
              <span class="font-medium">{{ selectedDepartment }}</span>
            </div>
            <div class="flex items-start gap-2">
              <span class="shrink-0 opacity-40">{{
                currentLang === 'zh' ? '医院' : 'Hospital'
              }}</span>
              <span class="font-medium">{{ selectedHospital.name }}</span>
            </div>
            <div
              v-if="currentDoctor.specialty"
              class="border-t border-[var(--color-text-100)]/10 pt-2"
            >
              <div class="mb-1 opacity-40">
                {{ t('appointment.doctor.specialty') }}
              </div>
              <p class="text-xs leading-relaxed">
                {{ currentDoctor.specialty }}
              </p>
            </div>
          </div>

          <button
            class="mt-4 w-full rounded-xl bg-[var(--color-primary-100)] py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            {{ t('appointment.book') }}
          </button>
        </section>

        <!-- 就医小助手 -->
        <section
          class="mica-card island-padding bg-gradient-to-br from-[var(--color-primary-100)]/10 to-transparent"
        >
          <h3 class="mb-3 text-sm font-bold">
            💡 {{ currentLang === 'zh' ? '就医小助手' : 'Medical Tips' }}
          </h3>
          <ul class="space-y-2">
            <li
              class="flex cursor-pointer items-center gap-2 text-[11px] opacity-60 hover:text-[var(--color-primary-100)]"
            >
              <span>➜</span>
              {{
                currentLang === 'zh'
                  ? '首次就诊如何办理医保卡？'
                  : 'How to apply for medical insurance card?'
              }}
            </li>
            <li
              class="flex cursor-pointer items-center gap-2 text-[11px] opacity-60 hover:text-[var(--color-primary-100)]"
            >
              <span>➜</span>
              {{
                currentLang === 'zh'
                  ? '门诊大楼平面图查询'
                  : 'Outpatient building floor plan'
              }}
            </li>
            <li
              class="flex cursor-pointer items-center gap-2 text-[11px] opacity-60 hover:text-[var(--color-primary-100)]"
            >
              <span>➜</span>
              {{
                currentLang === 'zh'
                  ? '24小时急诊绿色通道说明'
                  : '24-hour emergency green channel'
              }}
            </li>
          </ul>
        </section>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.appointment-page {
  min-height: 100vh;
  background-color: var(--color-bg-100);
}

.mica-card {
  background: rgba(255, 255, 255, 0.45);
  backdrop-filter: blur(20px) saturate(1.8);
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 24px;
}

.dark .mica-card {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.island-padding {
  padding: 1.5rem;
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

/* 响应式排班表文字大小微调 */
@media (max-width: 640px) {
  .island-padding {
    padding: 1rem;
  }
}
</style>
