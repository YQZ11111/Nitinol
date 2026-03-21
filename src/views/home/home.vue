<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Autoplay, Pagination, Navigation } from 'swiper/modules'
import NiAvatar from '@/components/NiAvatar.vue'
import { useI18n } from '@/composables/useI18n'

// Import Swiper styles
import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/navigation'

const router = useRouter()
const { t, locale } = useI18n()

// Swiper 模块
const swiperModules = [Autoplay, Pagination, Navigation]

// --- Banner数据 ---
const banners = computed(() => [
  {
    id: 1,
    title: t('home.banners.main.title'),
    subtitle: t('home.banners.main.subtitle'),
    icon: '🏥',
    gradient: 'from-[var(--color-primary-100)] to-[var(--color-accent-100)]',
    bgPattern:
      'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.15) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(255,255,255,0.1) 0%, transparent 40%)',
    action: t('home.banners.main.action'),
    link: '/ai',
  },
  {
    id: 2,
    title: t('home.banners.elderly.title'),
    subtitle: t('home.banners.elderly.subtitle'),
    icon: '👴',
    gradient: 'from-[var(--color-primary-100)] to-[var(--color-accent-100)]',
    bgPattern:
      'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.15) 0%, transparent 45%), radial-gradient(circle at 70% 70%, rgba(255,255,255,0.1) 0%, transparent 35%)',
    action: t('home.banners.elderly.action'),
    link: '/ai?mode=elderly',
  },
  {
    id: 3,
    title: t('home.banners.traveler.title'),
    subtitle: t('home.banners.traveler.subtitle'),
    icon: '🧳',
    gradient: 'from-[var(--color-primary-100)] to-[var(--color-accent-100)]',
    bgPattern:
      'radial-gradient(circle at 15% 60%, rgba(255,255,255,0.15) 0%, transparent 50%), radial-gradient(circle at 85% 40%, rgba(255,255,255,0.1) 0%, transparent 40%)',
    action: t('home.banners.traveler.action'),
    link: '/ai?mode=traveler',
  },
  {
    id: 4,
    title: t('home.banners.children.title'),
    subtitle: t('home.banners.children.subtitle'),
    icon: '👶',
    gradient: 'from-[var(--color-primary-100)] to-[var(--color-accent-100)]',
    bgPattern:
      'radial-gradient(circle at 25% 25%, rgba(255,255,255,0.15) 0%, transparent 45%), radial-gradient(circle at 75% 75%, rgba(255,255,255,0.1) 0%, transparent 35%)',
    action: t('home.banners.children.action'),
    link: '/ai?mode=children',
  },
  {
    id: 5,
    title: t('home.banners.fever.title'),
    subtitle: t('home.banners.fever.subtitle'),
    icon: '🤒',
    gradient: 'from-[var(--color-primary-100)] to-[var(--color-accent-100)]',
    bgPattern:
      'radial-gradient(circle at 20% 40%, rgba(255,255,255,0.15) 0%, transparent 50%), radial-gradient(circle at 80% 60%, rgba(255,255,255,0.1) 0%, transparent 40%)',
    action: t('home.banners.fever.action'),
    link: '/ai?mode=fever',
  },
  {
    id: 6,
    title: t('home.banners.pediatric.title'),
    subtitle: t('home.banners.pediatric.subtitle'),
    icon: '🚑',
    gradient: 'from-[var(--color-primary-100)] to-[var(--color-accent-100)]',
    bgPattern:
      'radial-gradient(circle at 30% 70%, rgba(255,255,255,0.15) 0%, transparent 45%), radial-gradient(circle at 70% 30%, rgba(255,255,255,0.1) 0%, transparent 35%)',
    action: t('home.banners.pediatric.action'),
    link: '/ai?mode=pediatric',
  },
])

const showCityModal = ref(false)
const citySearchQuery = ref('')
const selectedCity = ref('上海市')
const selectedDistrict = ref('浦东新区')

// 医院横向滚动区域拖拽支持
const hospitalScrollRef = ref<HTMLElement | null>(null)
const isDragging = ref(false)
const startX = ref(0)
const scrollLeft = ref(0)

const handleMouseDown = (e: MouseEvent) => {
  if (!hospitalScrollRef.value) return
  isDragging.value = true
  startX.value = e.pageX - hospitalScrollRef.value.offsetLeft
  scrollLeft.value = hospitalScrollRef.value.scrollLeft
  hospitalScrollRef.value.style.cursor = 'grabbing'
}

const handleMouseMove = (e: MouseEvent) => {
  if (!isDragging.value || !hospitalScrollRef.value) return
  e.preventDefault()
  const x = e.pageX - hospitalScrollRef.value.offsetLeft
  const walk = (x - startX.value) * 1.5 // 滚动速度倍数
  hospitalScrollRef.value.scrollLeft = scrollLeft.value - walk
}

const handleMouseUp = () => {
  isDragging.value = false
  if (hospitalScrollRef.value) {
    hospitalScrollRef.value.style.cursor = 'grab'
  }
}

const handleMouseLeave = () => {
  isDragging.value = false
  if (hospitalScrollRef.value) {
    hospitalScrollRef.value.style.cursor = 'grab'
  }
}

// 滚轮横向滚动
const handleWheel = (e: WheelEvent) => {
  if (!hospitalScrollRef.value) return
  // 检测是否为横向滚动（有deltaX）或者是Shift+滚轮
  if (e.deltaX !== 0 || e.shiftKey) {
    return // 让浏览器默认处理横向滚动
  }
  // 阻止默认行为，实现纵向滚轮控制横向滚动
  e.preventDefault()
  hospitalScrollRef.value.scrollLeft += e.deltaY
}

// 城市名称映射
const cityNameMap: Record<string, string> = {
  北京: 'Beijing',
  上海: 'Shanghai',
  广州: 'Guangzhou',
  深圳: 'Shenzhen',
  杭州: 'Hangzhou',
  南京: 'Nanjing',
  成都: 'Chengdu',
  武汉: 'Wuhan',
  西安: "Xi'an",
  重庆: 'Chongqing',
  上海市: 'Shanghai',
  浦东新区: 'Pudong',
  安庆: 'Anqing',
  安阳: 'Anyang',
  鞍山: 'Anshan',
  北海: 'Beihai',
  包头: 'Baotou',
  保定: 'Baoding',
  长沙: 'Changsha',
  长春: 'Changchun',
  常州: 'Changzhou',
  贵阳: 'Guiyang',
  桂林: 'Guilin',
  赣州: 'Ganzhou',
  合肥: 'Hefei',
  哈尔滨: 'Harbin',
  海口: 'Haikou',
  呼和浩特: 'Hohhot',
  沈阳: 'Shenyang',
  石家庄: 'Shijiazhuang',
  苏州: 'Suzhou',
  三亚: 'Sanya',
  无锡: 'Wuxi',
  温州: 'Wenzhou',
  乌鲁木齐: 'Urumqi',
  威海: 'Weihai',
}

const getCityDisplayName = (city: string) => {
  return locale.value === 'en' && cityNameMap[city] ? cityNameMap[city] : city
}

const hotCities = ref([
  '北京',
  '上海',
  '广州',
  '深圳',
  '杭州',
  '南京',
  '成都',
  '武汉',
  '西安',
  '重庆',
])

const cityList = ref([
  { letter: 'A', cities: ['安庆', '安阳', '鞍山'] },
  { letter: 'B', cities: ['北京', '北海', '包头', '保定'] },
  { letter: 'C', cities: ['成都', '重庆', '长沙', '长春', '常州'] },
  { letter: 'G', cities: ['广州', '贵阳', '桂林', '赣州'] },
  { letter: 'H', cities: ['杭州', '合肥', '哈尔滨', '海口', '呼和浩特'] },
  { letter: 'S', cities: ['上海', '深圳', '沈阳', '石家庄', '苏州', '三亚'] },
  { letter: 'W', cities: ['武汉', '无锡', '温州', '乌鲁木齐', '威海'] },
  // ... 简略展示，实际可保留你完整的列表
])

const searchQuery = ref('')
const quickSearchTags = computed(() => t('home.search.tags') as string[])

const userGroups = computed(() => [
  {
    id: 'elderly',
    title: t('home.userGroups.elderly.title'),
    subtitle: t('home.userGroups.elderly.subtitle'),
    icon: '👴',
    color: 'from-amber-500/20 to-orange-500/10',
    borderColor: 'border-amber-500/30',
  },
  {
    id: 'children',
    title: t('home.userGroups.children.title'),
    subtitle: t('home.userGroups.children.subtitle'),
    icon: '👶',
    color: 'from-sky-500/20 to-blue-500/10',
    borderColor: 'border-sky-500/30',
  },
  {
    id: 'traveler',
    title: t('home.userGroups.traveler.title'),
    subtitle: t('home.userGroups.traveler.subtitle'),
    icon: '🧳',
    color: 'from-emerald-500/20 to-teal-500/10',
    borderColor: 'border-emerald-500/30',
  },
])

const topHospitals = computed(() => [
  {
    id: 1,
    name: t('home.topHospitals.hospitals.xiehe.name'),
    tags: t('home.topHospitals.hospitals.xiehe.tags') as string[],
    status: t('home.topHospitals.status.available'),
    statusColor: 'emerald',
    distance: '1200km',
  },
  {
    id: 2,
    name: t('home.topHospitals.hospitals.huaxi.name'),
    tags: t('home.topHospitals.hospitals.huaxi.tags') as string[],
    status: t('home.topHospitals.status.available'),
    statusColor: 'emerald',
    distance: '1600km',
  },
  {
    id: 3,
    name: t('home.topHospitals.hospitals.ruijin.name'),
    tags: t('home.topHospitals.hospitals.ruijin.tags') as string[],
    status: t('home.topHospitals.status.full'),
    statusColor: 'amber',
    distance: '8.5km',
  },
  {
    id: 4,
    name: t('home.topHospitals.hospitals.zhongshan.name'),
    tags: t('home.topHospitals.hospitals.zhongshan.tags') as string[],
    status: t('home.topHospitals.status.available'),
    statusColor: 'emerald',
    distance: '1400km',
  },
])

const smartFeatures = computed(() => [
  {
    id: 1,
    title: t('home.smartFeatures.records.title'),
    desc: t('home.smartFeatures.records.desc'),
    icon: '📋',
    action: t('home.smartFeatures.records.action'),
  },
  {
    id: 2,
    title: t('home.smartFeatures.medication.title'),
    desc: t('home.smartFeatures.medication.desc'),
    icon: '💊',
    action: t('home.smartFeatures.medication.action'),
  },
  {
    id: 3,
    title: t('home.smartFeatures.appointments.title'),
    desc: t('home.smartFeatures.appointments.desc'),
    icon: '📅',
    action: t('home.smartFeatures.appointments.action'),
  },
  {
    id: 4,
    title: t('home.smartFeatures.healthRecords.title'),
    desc: t('home.smartFeatures.healthRecords.desc'),
    icon: '📊',
    action: t('home.smartFeatures.healthRecords.action'),
  },
])

const dynamicNews = computed(() => [
  {
    id: 1,
    title: t('home.news.items.item1.title'),
    hospital: t('home.news.items.item1.hospital'),
    type: t('home.news.types.notice'),
    time: '2小时前',
  },
  {
    id: 2,
    title: t('home.news.items.item2.title'),
    hospital: t('home.news.items.item2.hospital'),
    type: t('home.news.types.urgent'),
    time: '5小时前',
  },
  {
    id: 3,
    title: t('home.news.items.item3.title'),
    hospital: t('home.news.items.item3.hospital'),
    type: t('home.news.types.feature'),
    time: '1天前',
  },
])

const emergencyTypes = computed(() => [
  {
    icon: '🐍',
    title: t('home.emergency.types.snake.title'),
    desc: t('home.emergency.types.snake.desc'),
  },
  {
    icon: '🤕',
    title: t('home.emergency.types.injury.title'),
    desc: t('home.emergency.types.injury.desc'),
  },
  {
    icon: '💔',
    title: t('home.emergency.types.heart.title'),
    desc: t('home.emergency.types.heart.desc'),
  },
  {
    icon: '😵',
    title: t('home.emergency.types.poison.title'),
    desc: t('home.emergency.types.poison.desc'),
  },
])

// --- 逻辑与方法 ---
const filteredCities = computed(() => {
  if (!citySearchQuery.value) return cityList.value
  const query = citySearchQuery.value.toLowerCase()
  return cityList.value
    .map((group) => ({
      letter: group.letter,
      cities: group.cities.filter((city) => city.toLowerCase().includes(query)),
    }))
    .filter((group) => group.cities.length > 0)
})

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    router.push(`/ai?q=${encodeURIComponent(searchQuery.value)}`)
  }
}

const handleTagClick = (tag: string) => {
  searchQuery.value = tag
  handleSearch()
}

const handleUserGroupClick = (groupId: string) => {
  router.push(`/ai?mode=${groupId}`)
}

const openCityModal = () => {
  showCityModal.value = true
  citySearchQuery.value = ''
  document.body.style.overflow = 'hidden'
}

const closeCityModal = () => {
  showCityModal.value = false
  document.body.style.overflow = ''
}

const selectCity = (city: string) => {
  selectedCity.value = city
  selectedDistrict.value = '市中心'
  closeCityModal()
}

const useCurrentLocation = () => {
  selectedCity.value = '上海市'
  selectedDistrict.value = '浦东新区'
  closeCityModal()
}
</script>

<template>
  <div class="home-wrapper">
    <div class="main-content">
      <section class="mb-8">
        <swiper
          :modules="swiperModules"
          :slides-per-view="1"
          :loop="true"
          :autoplay="{ delay: 5000, disableOnInteraction: false }"
          :pagination="{ clickable: true }"
          :navigation="true"
          class="banner-swiper overflow-hidden rounded-[28px] shadow-[var(--color-primary-100)]/10 shadow-2xl"
        >
          <swiper-slide v-for="banner in banners" :key="banner.id">
            <div
              class="relative h-[220px] overflow-hidden sm:h-[300px] md:h-[360px]"
              :class="banner.gradient"
              :style="{
                backgroundColor: 'var(--color-bg-100)',
                backgroundImage: banner.bgPattern,
              }"
            >
              <div
                class="absolute inset-0 bg-gradient-to-br opacity-90"
                :class="banner.gradient"
              ></div>
              <div
                class="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-white/20 blur-3xl sm:h-80 sm:w-80"
              ></div>
              <div
                class="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-white/15 blur-2xl sm:h-60 sm:w-60"
              ></div>

              <div
                class="absolute inset-0 flex items-center px-6 sm:px-12 md:px-20"
              >
                <div class="flex-1">
                  <div class="mb-3 flex items-center gap-3 sm:mb-4 sm:gap-4">
                    <span
                      class="text-4xl drop-shadow-lg sm:text-5xl md:text-6xl"
                      >{{ banner.icon }}</span
                    >
                    <div class="h-8 w-px bg-white/30 sm:h-10"></div>
                    <span
                      class="text-xs tracking-widest text-white/80 uppercase sm:text-sm"
                      >Nitinol Project</span
                    >
                  </div>
                  <h2
                    class="mb-2 text-2xl font-bold text-white drop-shadow-lg sm:mb-3 sm:text-3xl md:text-4xl lg:text-5xl"
                  >
                    {{ banner.title }}
                  </h2>
                  <p
                    class="mb-6 max-w-xl text-sm text-white/90 drop-shadow-md sm:mb-8 sm:text-base md:text-lg"
                  >
                    {{ banner.subtitle }}
                  </p>
                  <button
                    class="rounded-xl bg-white px-6 py-2.5 text-sm font-bold text-[var(--color-primary-100)] shadow-lg transition-all hover:scale-105 active:scale-95 sm:px-8 sm:py-3.5 sm:text-base"
                    @click="router.push(banner.link)"
                  >
                    {{ banner.action }}
                  </button>
                </div>
              </div>
            </div>
          </swiper-slide>
        </swiper>
      </section>

      <section class="mica-card island-padding relative z-10 mb-8">
        <div class="flex flex-col gap-4 lg:flex-row lg:gap-6">
          <div class="flex shrink-0 items-center gap-4">
            <div
              class="group -m-2 flex cursor-pointer items-center gap-3 rounded-xl p-2 transition-all hover:bg-[var(--color-text-100)]/5"
              @click="openCityModal"
            >
              <div
                class="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-primary-100)]/10"
              >
                <span class="text-2xl text-[var(--color-primary-100)]">📍</span>
              </div>
              <div>
                <div class="text-xs text-[var(--color-text-200)] opacity-50">
                  {{ t('home.city.current') }}
                </div>
                <div
                  class="flex items-center gap-1 text-sm font-bold text-[var(--color-text-100)] transition-colors group-hover:text-[var(--color-primary-100)] sm:text-base"
                >
                  {{ getCityDisplayName(selectedCity) }}
                  <span class="text-[10px] opacity-40">▼</span>
                </div>
              </div>
            </div>
            <div
              class="hidden h-10 w-px bg-[var(--color-text-100)]/10 sm:block"
            ></div>
            <div class="hidden sm:block">
              <div class="text-xs text-[var(--color-text-200)] opacity-60">
                {{ t('home.aqi.title') }}：<span
                  class="font-bold text-emerald-500"
                  >{{ t('home.aqi.level1') }}</span
                >
              </div>
              <div
                class="mt-0.5 text-xs text-[var(--color-text-100)] sm:text-sm"
              >
                {{ t('home.healthIndex.respiratory')
                }}<span class="text-amber-500">{{
                  t('home.healthIndex.moderate')
                }}</span>
              </div>
            </div>
          </div>

          <div class="relative flex-1">
            <input
              v-model="searchQuery"
              type="text"
              :placeholder="t('home.search.placeholder')"
              class="h-12 w-full rounded-2xl border border-[var(--color-text-100)]/10 bg-[var(--color-text-100)]/5 px-5 pr-24 text-sm text-[var(--color-text-100)] ring-[var(--color-primary-100)]/10 transition-all placeholder:text-[var(--color-text-200)]/40 focus:border-[var(--color-primary-100)] focus:bg-transparent focus:ring-4 focus:outline-none"
              @keyup.enter="handleSearch"
            />
            <button
              class="absolute top-1.5 right-1.5 h-9 rounded-xl bg-[var(--color-primary-100)] px-5 text-sm font-bold text-white shadow-[var(--color-primary-100)]/30 shadow-md transition-all hover:bg-[var(--color-primary-200)] active:scale-95"
              @click="handleSearch"
            >
              {{ t('home.search.button') }}
            </button>
          </div>
        </div>

        <div class="mt-4 flex flex-wrap items-center gap-2">
          <span class="text-xs text-[var(--color-text-200)] opacity-50"
            >{{ t('home.search.hotSearch') }}：</span
          >
          <button
            v-for="tag in quickSearchTags"
            :key="tag"
            class="chip text-xs text-[var(--color-text-100)]"
            @click="handleTagClick(tag)"
          >
            {{ tag }}
          </button>
        </div>
      </section>

      <section
        class="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3"
      >
        <div
          v-for="group in userGroups"
          :key="group.id"
          class="mica-card island-padding group relative cursor-pointer overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
          :class="group.borderColor"
          @click="handleUserGroupClick(group.id)"
        >
          <div
            class="absolute inset-0 bg-gradient-to-br opacity-40 transition-opacity group-hover:opacity-60"
            :class="group.color"
          ></div>
          <div class="relative flex items-center gap-4">
            <span
              class="text-4xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6"
              >{{ group.icon }}</span
            >
            <div class="min-w-0 flex-1">
              <div class="text-lg font-bold text-[var(--color-text-100)]">
                {{ group.title }}
              </div>
              <div
                class="mt-0.5 truncate text-xs text-[var(--color-text-200)] opacity-70"
              >
                {{ group.subtitle }}
              </div>
            </div>
            <span
              class="text-xl opacity-30 transition-all group-hover:translate-x-1 group-hover:text-[var(--color-primary-100)] group-hover:opacity-100"
              >→</span
            >
          </div>
        </div>
      </section>

      <section class="mica-card island-padding relative mb-8 overflow-hidden">
        <div
          class="absolute -top-32 -right-32 h-96 w-96 animate-pulse rounded-full bg-[var(--color-primary-100)] opacity-10 blur-[100px]"
        ></div>
        <div
          class="absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-[var(--color-accent-200)] opacity-10 blur-[80px]"
        ></div>

        <div
          class="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-2"
        >
          <div class="pr-0 lg:pr-8">
            <div class="mb-6 flex items-center gap-4">
              <NiAvatar size="xl" rounded="2xl" />
              <div>
                <div
                  class="mb-1 text-xs font-bold tracking-widest text-[var(--color-primary-100)] uppercase opacity-80"
                >
                  {{ t('home.ai.subtitle') }}
                </div>
                <h2
                  class="font-chinese text-3xl font-bold text-[var(--color-text-100)]"
                >
                  {{ t('home.ai.name') }}
                </h2>
              </div>
            </div>

            <p
              class="mb-6 text-sm leading-relaxed text-[var(--color-text-200)] opacity-80"
            >
              {{ t('home.ai.description') }}
            </p>

            <div class="mb-8 flex flex-wrap gap-3">
              <button
                class="chip text-sm font-medium"
                @click="router.push('/ai')"
              >
                💬 {{ t('home.ai.tags.symptom') }}
              </button>
              <button
                class="chip text-sm font-medium"
                @click="router.push('/appointment')"
              >
                🏥 {{ t('home.ai.tags.guide') }}
              </button>
              <button
                class="chip text-sm font-medium"
                @click="router.push('/profile')"
              >
                📊 {{ t('home.ai.tags.report') }}
              </button>
            </div>

            <div class="flex flex-col gap-4 sm:flex-row">
              <button
                class="btn-main px-8 py-3 text-base"
                @click="router.push('/ai')"
              >
                <span class="mr-2">💬</span>{{ t('home.ai.startChat') }}
              </button>
              <button
                class="btn-sub px-8 py-3 text-base"
                @click="router.push('/appointment')"
              >
                <span class="mr-2">📅</span>{{ t('home.ai.quickBook') }}
              </button>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3 sm:gap-4">
            <div
              v-for="feature in smartFeatures"
              :key="feature.id"
              class="group cursor-pointer rounded-2xl border border-[var(--color-text-100)]/10 bg-[var(--color-bg-200)]/30 p-5 transition-all duration-300 hover:border-[var(--color-primary-100)]/50 hover:bg-[var(--color-bg-200)] hover:shadow-lg"
            >
              <div
                class="mb-3 text-2xl transition-transform group-hover:scale-110 sm:text-3xl"
              >
                {{ feature.icon }}
              </div>
              <div
                class="mb-1 text-base font-bold text-[var(--color-text-100)]"
              >
                {{ feature.title }}
              </div>
              <div class="mb-3 text-xs text-[var(--color-text-200)] opacity-60">
                {{ feature.desc }}
              </div>
              <div
                class="text-xs font-bold text-[var(--color-primary-100)] opacity-0 transition-opacity group-hover:opacity-100"
              >
                {{ feature.action }} <span>→</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="mica-card island-padding mb-8 overflow-hidden">
        <div
          class="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <h2
              class="font-chinese flex items-center gap-2 text-2xl font-bold text-[var(--color-text-100)]"
            >
              <span
                class="h-6 w-1.5 rounded-full bg-[var(--color-primary-100)]"
              ></span>
              {{ t('home.topHospitals.title') }}
            </h2>
            <p class="mt-1 text-sm text-[var(--color-text-200)] opacity-60">
              {{ t('home.topHospitals.subtitle') }}
            </p>
          </div>
          <button
            class="flex items-center gap-1 text-sm font-bold text-[var(--color-primary-100)] transition-opacity hover:opacity-80"
          >
            {{ t('home.topHospitals.viewAll') }} <span>→</span>
          </button>
        </div>

        <div
          ref="hospitalScrollRef"
          class="no-scrollbar -mx-2 flex gap-4 overflow-x-auto px-2 pb-4 select-none"
          style="cursor: grab; user-select: none; -webkit-user-select: none"
          @mousedown="handleMouseDown"
          @mousemove="handleMouseMove"
          @mouseup="handleMouseUp"
          @mouseleave="handleMouseLeave"
          @wheel="handleWheel"
        >
          <div
            v-for="h in topHospitals"
            :key="h.id"
            class="group min-w-[280px] cursor-pointer rounded-2xl border border-[var(--color-text-100)]/10 bg-[var(--color-text-100)]/5 p-5 transition-all hover:-translate-y-1 hover:border-[var(--color-primary-100)]/30 hover:shadow-lg sm:min-w-[320px]"
            style="user-select: none; -webkit-user-select: none"
          >
            <div class="mb-3 flex items-start justify-between">
              <span
                :class="`rounded-lg px-2.5 py-1 text-xs font-bold bg-${h.statusColor}-500/10 text-${h.statusColor}-500`"
              >
                {{ h.status }}
              </span>
              <span class="text-xs text-[var(--color-text-200)] opacity-40"
                >{{ t('home.topHospitals.distance') }} {{ h.distance }}</span
              >
            </div>
            <div class="mb-3 text-lg font-bold text-[var(--color-text-100)]">
              {{ h.name }}
            </div>
            <div class="mb-4 flex flex-wrap gap-2">
              <span
                v-for="tag in h.tags"
                :key="tag"
                class="rounded-md bg-[var(--color-text-100)]/10 px-2 py-1 text-[10px] text-[var(--color-text-200)]"
              >
                {{ tag }}
              </span>
            </div>
            <div class="flex gap-2">
              <button
                class="flex-1 rounded-xl bg-[var(--color-primary-100)]/10 py-2.5 text-xs font-bold text-[var(--color-primary-100)] transition-colors hover:bg-[var(--color-primary-100)] hover:text-white"
              >
                {{ t('home.topHospitals.bookNow') }}
              </button>
              <button
                class="flex-1 rounded-xl bg-[var(--color-text-100)]/5 py-2.5 text-xs font-bold text-[var(--color-text-100)] transition-colors hover:bg-[var(--color-text-100)]/10"
              >
                {{ t('home.topHospitals.guide') }}
              </button>
            </div>
          </div>
        </div>
      </section>

      <div class="mb-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
        <div class="lg:col-span-2">
          <div
            class="mica-card island-padding flex h-full flex-col border-red-500/20 bg-gradient-to-br from-red-500/5 to-transparent"
          >
            <div class="mb-6 flex items-center gap-3">
              <span class="animate-pulse text-3xl">🚨</span>
              <div>
                <h3 class="text-xl font-bold text-red-500">
                  {{ t('home.emergency.title') }}
                </h3>
                <p class="mt-0.5 text-xs font-medium text-red-500/60">
                  {{ t('home.emergency.subtitle') }}
                </p>
              </div>
            </div>

            <div class="mb-6 grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4">
              <div
                v-for="type in emergencyTypes"
                :key="type.title"
                class="group flex cursor-pointer flex-col justify-center rounded-2xl border border-red-500/10 bg-red-500/5 p-3 text-center transition-all hover:-translate-y-1 hover:bg-red-500/10 hover:shadow-md"
              >
                <div
                  class="mb-2 text-2xl transition-transform group-hover:scale-110"
                >
                  {{ type.icon }}
                </div>
                <div class="mb-1 text-sm font-bold text-red-500">
                  {{ type.title }}
                </div>
                <div
                  class="hidden text-[10px] leading-tight text-red-500/60 sm:block"
                >
                  {{ type.desc }}
                </div>
              </div>
            </div>

            <div class="mt-auto flex flex-col gap-3 sm:flex-row">
              <button
                class="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 py-3.5 text-base font-bold text-white shadow-lg shadow-red-500/20 transition-all hover:bg-red-600 active:scale-95"
              >
                <span>📞</span> {{ t('home.emergency.call120') }}
              </button>
              <button
                class="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-red-500/20 bg-transparent py-3.5 text-base font-bold text-red-500 transition-all hover:bg-red-500/10 active:scale-95"
                @click="router.push('/ai?mode=emergency')"
              >
                <span>💬</span> {{ t('home.emergency.aiAssist') }}
              </button>
            </div>
          </div>
        </div>

        <div class="mica-card island-padding h-full">
          <div
            class="mb-5 flex items-center justify-between border-b border-[var(--color-text-100)]/10 pb-4"
          >
            <h4
              class="flex items-center gap-2 text-lg font-bold text-[var(--color-text-100)]"
            >
              <span class="text-[var(--color-primary-100)]">📢</span>
              {{ t('home.news.title') }}
            </h4>
            <span class="text-[10px] tracking-widest uppercase opacity-40"
              >Updates</span
            >
          </div>

          <div class="space-y-4">
            <div
              v-for="news in dynamicNews"
              :key="news.id"
              class="group relative cursor-pointer border-l-2 border-transparent pl-3 transition-all hover:border-[var(--color-primary-100)]"
            >
              <div
                class="mb-1 text-xs font-bold"
                :class="
                  news.type === t('home.news.types.urgent')
                    ? 'text-red-500'
                    : 'text-[var(--color-primary-100)]'
                "
              >
                [{{ news.type }}]
              </div>
              <div
                class="mb-1.5 line-clamp-2 text-sm font-bold text-[var(--color-text-100)] transition-colors group-hover:text-[var(--color-primary-100)]"
              >
                {{ news.title }}
              </div>
              <div
                class="flex items-center gap-2 text-[10px] text-[var(--color-text-200)] opacity-50"
              >
                <span class="truncate">{{ news.hospital }}</span>
                <span>·</span>
                <span>{{ news.time }}</span>
              </div>
            </div>
          </div>

          <button
            class="mt-6 w-full rounded-xl bg-[var(--color-text-100)]/5 py-2.5 text-sm font-bold text-[var(--color-text-100)] opacity-80 transition-all hover:bg-[var(--color-text-100)]/10 hover:opacity-100"
          >
            {{ t('home.news.more') }}
          </button>
        </div>
      </div>

      <footer
        class="mt-12 border-t border-[var(--color-text-100)]/10 pt-10 pb-8"
      >
        <div class="mb-10 grid grid-cols-2 gap-8 sm:grid-cols-4 lg:gap-12">
          <div class="col-span-2 sm:col-span-4 lg:col-span-1">
            <div class="mb-4 flex items-center gap-2">
              <NiAvatar size="md" rounded="lg" />
              <span
                class="font-heading-en text-xl font-bold tracking-widest text-[var(--color-text-100)]"
                >NITINOL</span
              >
            </div>
            <p
              class="text-sm leading-relaxed text-[var(--color-text-200)] opacity-70"
            >
              {{ t('home.footer.slogan') }}
            </p>
          </div>

          <div>
            <h5 class="mb-4 text-sm font-bold text-[var(--color-text-100)]">
              {{ t('home.footer.about') }}
            </h5>
            <ul
              class="space-y-3 text-sm text-[var(--color-text-200)] opacity-70"
            >
              <li>
                <a
                  href="#"
                  class="transition-colors hover:text-[var(--color-primary-100)]"
                  >{{ t('home.footer.links.origin') }}</a
                >
              </li>
              <li>
                <a
                  href="#"
                  class="transition-colors hover:text-[var(--color-primary-100)]"
                  >{{ t('home.footer.links.whitepaper') }}</a
                >
              </li>
              <li>
                <a
                  href="#"
                  class="transition-colors hover:text-[var(--color-primary-100)]"
                  >{{ t('home.footer.links.join') }}</a
                >
              </li>
            </ul>
          </div>
          <div>
            <h5 class="mb-4 text-sm font-bold text-[var(--color-text-100)]">
              {{ t('home.footer.support') }}
            </h5>
            <ul
              class="space-y-3 text-sm text-[var(--color-text-200)] opacity-70"
            >
              <li>
                <a
                  href="#"
                  class="transition-colors hover:text-[var(--color-primary-100)]"
                  >{{ t('home.footer.links.guide') }}</a
                >
              </li>
              <li>
                <a
                  href="#"
                  class="transition-colors hover:text-[var(--color-primary-100)]"
                  >{{ t('home.footer.links.privacy') }}</a
                >
              </li>
              <li>
                <a
                  href="#"
                  class="transition-colors hover:text-[var(--color-primary-100)]"
                  >{{ t('home.footer.links.feedback') }}</a
                >
              </li>
            </ul>
          </div>
          <div>
            <h5 class="mb-4 text-sm font-bold text-[var(--color-text-100)]">
              {{ t('home.footer.cooperation') }}
            </h5>
            <ul
              class="space-y-3 text-sm text-[var(--color-text-200)] opacity-70"
            >
              <li>
                <a
                  href="#"
                  class="transition-colors hover:text-[var(--color-primary-100)]"
                  >{{ t('home.footer.links.hospital') }}</a
                >
              </li>
              <li>
                <a
                  href="#"
                  class="transition-colors hover:text-[var(--color-primary-100)]"
                  >{{ t('home.footer.links.api') }}</a
                >
              </li>
              <li>
                <a
                  href="#"
                  class="transition-colors hover:text-[var(--color-primary-100)]"
                  >{{ t('home.footer.links.business') }}</a
                >
              </li>
            </ul>
          </div>
        </div>

        <div
          class="border-t border-[var(--color-text-100)]/5 pt-6 text-center text-xs tracking-widest text-[var(--color-text-200)] opacity-40"
        >
          {{ t('home.footer.copyright') }}
        </div>
      </footer>
    </div>

    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="showCityModal"
          class="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
        >
          <div
            class="absolute inset-0 bg-black/40 backdrop-blur-md transition-opacity"
            @click="closeCityModal"
          ></div>

          <div
            class="relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] border border-[var(--color-text-100)]/10 bg-[var(--color-bg-100)] shadow-2xl"
          >
            <header
              class="flex items-center justify-between border-b border-[var(--color-text-100)]/10 px-6 py-5"
            >
              <h3 class="text-lg font-bold text-[var(--color-text-100)]">
                {{ t('home.city.select') }}
              </h3>
              <button
                @click="closeCityModal"
                class="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-text-100)]/5 text-[var(--color-text-100)] transition-colors hover:bg-[var(--color-text-100)]/10"
              >
                ✕
              </button>
            </header>

            <div class="border-b border-[var(--color-text-100)]/5 p-6 pb-2">
              <div class="relative mb-6">
                <span
                  class="absolute top-1/2 left-4 -translate-y-1/2 text-lg opacity-40"
                  >🔍</span
                >
                <input
                  v-model="citySearchQuery"
                  type="text"
                  :placeholder="t('home.city.search')"
                  class="w-full rounded-xl border border-[var(--color-text-100)]/10 bg-[var(--color-text-100)]/5 py-3 pr-4 pl-12 text-sm text-[var(--color-text-100)] transition-colors focus:border-[var(--color-primary-100)] focus:bg-transparent focus:outline-none"
                />
              </div>

              <div class="mb-4 flex items-center justify-between">
                <span
                  class="text-sm font-bold text-[var(--color-text-200)] opacity-70"
                  >{{ t('home.city.current') }}</span
                >
                <button
                  @click="useCurrentLocation"
                  class="text-xs font-bold text-[var(--color-primary-100)] hover:underline"
                >
                  {{ t('home.city.relocate') }}
                </button>
              </div>
              <div class="mb-6 flex gap-3">
                <button
                  class="flex items-center gap-2 rounded-xl bg-[var(--color-primary-100)]/10 px-5 py-2.5 text-sm font-bold text-[var(--color-primary-100)]"
                  @click="selectCity('上海市')"
                >
                  📍 {{ getCityDisplayName('上海市') }}
                </button>
              </div>

              <div
                class="mb-3 text-sm font-bold text-[var(--color-text-200)] opacity-70"
              >
                {{ t('home.city.hot') }}
              </div>
              <div class="mb-2 flex flex-wrap gap-2">
                <button
                  v-for="city in hotCities"
                  :key="city"
                  class="rounded-lg bg-[var(--color-text-100)]/5 px-4 py-2 text-sm text-[var(--color-text-100)] transition-colors hover:bg-[var(--color-text-100)]/10"
                  @click="selectCity(city)"
                >
                  {{ getCityDisplayName(city) }}
                </button>
              </div>
            </div>

            <div class="no-scrollbar flex-1 overflow-y-auto p-6 pt-4">
              <div
                v-if="filteredCities.length === 0"
                class="py-10 text-center text-sm text-[var(--color-text-200)] opacity-50"
              >
                {{ t('home.city.noResult') }}
              </div>
              <div
                v-for="group in filteredCities"
                :key="group.letter"
                class="mb-6"
              >
                <h4
                  class="sticky top-0 z-10 -mx-6 mb-3 bg-[var(--color-bg-100)]/80 px-6 py-2 text-sm font-bold text-[var(--color-primary-100)] backdrop-blur-md"
                >
                  {{ group.letter }}
                </h4>
                <div class="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  <button
                    v-for="city in group.cities"
                    :key="city"
                    class="rounded-lg px-3 py-2.5 text-left text-sm text-[var(--color-text-100)] transition-colors hover:bg-[var(--color-text-100)]/5"
                    @click="selectCity(city)"
                  >
                    {{ getCityDisplayName(city) }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.home-wrapper {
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

/* 核心：云母卡片 (Mica Card) 适配深浅色 */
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

/* 标签 Chip 样式 */
.chip {
  padding: 0.4rem 1rem;
  background: var(--color-bg-200);
  border: 1px solid var(--color-text-100);
  border-color: rgba(127, 127, 127, 0.1);
  color: var(--color-text-100);
  border-radius: 100px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.dark .chip {
  background: rgba(255, 255, 255, 0.05);
}

.chip:hover {
  background: var(--color-primary-100);
  color: white;
  border-color: var(--color-primary-100);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
}

/* 按钮系统 */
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

/* Swiper 样式重写 */
.banner-swiper {
  --swiper-pagination-color: #ffffff;
  --swiper-navigation-color: #ffffff;
  --swiper-navigation-size: 20px;
}

.banner-swiper :deep(.swiper-pagination-bullet) {
  background: #ffffff;
  opacity: 0.4;
  width: 6px;
  height: 6px;
  transition: all 0.3s;
}

.banner-swiper :deep(.swiper-pagination-bullet-active) {
  opacity: 1;
  width: 20px;
  border-radius: 4px;
}

.banner-swiper :deep(.swiper-button-prev),
.banner-swiper :deep(.swiper-button-next) {
  width: 44px;
  height: 44px;
  background: transparent;
  border-radius: 50%;
  border: none;
  transition: all 0.3s;
}

.banner-swiper :deep(.swiper-button-prev:hover),
.banner-swiper :deep(.swiper-button-next:hover) {
  background: transparent;
  transform: scale(1.1);
}

/* 隐藏滚动条 */
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

/* 弹窗过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
