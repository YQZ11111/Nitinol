<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import * as echarts from 'echarts'
import { useI18n } from '@/composables/useI18n'

const { t, locale } = useI18n()

// --- 1. ECharts 逻辑与主题适配 ---
const chartRef = ref<HTMLElement | null>(null)
let myChart: echarts.ECharts | null = null

// 根据深浅色模式获取对应的颜色配置
const getThemeColors = () => {
  const isDark = document.documentElement.classList.contains('dark')
  return {
    axis: isDark ? 'rgba(255, 255, 255, 0.45)' : 'rgba(0, 0, 0, 0.7)',
    split: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.08)',
    tooltipBg: isDark ? 'rgba(30, 30, 30, 0.9)' : 'rgba(255, 255, 255, 0.9)',
    tooltipText: isDark ? '#ffffff' : '#000000',
  }
}

const updateChartTheme = () => {
  if (!myChart) return
  const colors = getThemeColors()
  myChart.setOption({
    xAxis: {
      axisLabel: { color: colors.axis },
      axisLine: { lineStyle: { color: colors.split } },
    },
    yAxis: {
      axisLabel: { color: colors.axis },
      splitLine: { lineStyle: { color: colors.split } },
    },
    tooltip: {
      backgroundColor: colors.tooltipBg,
      textStyle: { color: colors.tooltipText },
    },
  })
}

const getChartOption = () => {
  const colors = getThemeColors()
  return {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: colors.tooltipBg,
      backdropFilter: 'blur(10px)',
      borderWidth: 0,
      textStyle: { color: colors.tooltipText, fontSize: 12 },
    },
    grid: {
      left: '2%',
      right: '2%',
      bottom: '5%',
      top: '15%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: t('about.growth.chart.months'),
      axisLine: { lineStyle: { color: colors.split } },
      axisLabel: { color: colors.axis, fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: colors.split, type: 'dashed' } },
      axisLabel: { color: colors.axis, fontSize: 11 },
    },
    series: [
      {
        name: t('about.growth.chart.seriesName'),
        type: 'bar',
        barWidth: '30%',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#ff6b6b' },
            { offset: 1, color: 'rgba(255, 107, 107, 0.1)' },
          ]),
          borderRadius: [6, 6, 0, 0],
        },
        data: [1200, 2100, 1800, 2800, 3400, 4200, 5800],
      },
    ],
  }
}

const initChart = () => {
  if (!chartRef.value) return
  myChart = echarts.init(chartRef.value)
  myChart.setOption(getChartOption())
}

// --- 2. 模拟数据 ---
const pendingHospitals = computed(() => [
  {
    name:
      t('about.ecosystem.hospitals.list')[0]?.name ||
      '上海交通大学医学院附属瑞金医院',
    status: t('about.partners.status.connected'),
  },
  {
    name: t('about.ecosystem.hospitals.list')[1]?.name || '四川大学华西医院',
    status: t('about.partners.status.review'),
  },
  {
    name:
      t('about.ecosystem.hospitals.list')[2]?.name || '复旦大学附属中山医院',
    status: t('about.partners.status.simulation'),
  },
  {
    name: t('about.ecosystem.hospitals.list')[3]?.name || '北京协和医院',
    status: t('about.partners.status.testing'),
  },
])

onMounted(() => {
  initChart()
  window.addEventListener('resize', () => myChart?.resize())
  // 监听 HTML class 变化以适配主题切换
  const observer = new MutationObserver(() => updateChartTheme())
  observer.observe(document.documentElement, { attributes: true })
})

// 监听语言变化，更新图表
watch(locale, () => {
  myChart?.setOption(getChartOption())
})

onUnmounted(() => {
  myChart?.dispose()
})
</script>

<template>
  <div class="about-wrapper">
    <div class="main-container">
      <section class="mica-card hero-section mb-12">
        <div class="py-24 text-center">
          <div class="badge-tag">{{ t('about.since') }}</div>
          <h1 class="brand-title">{{ t('about.title') }}</h1>
          <h2
            class="font-chinese mt-4 text-3xl font-bold tracking-[0.4em] text-[var(--color-text-100)]"
          >
            {{ t('about.subtitle') }}
          </h2>
          <div
            class="mx-auto mt-8 h-1 w-16 rounded-full bg-[var(--color-primary-100)]"
          ></div>
        </div>
      </section>

      <section
        class="mb-12 grid grid-cols-1 items-center gap-8 md:grid-cols-12"
      >
        <div class="mica-card p-12 md:col-span-7">
          <div
            class="mb-4 font-mono text-xs tracking-widest text-[var(--color-primary-100)] uppercase"
          >
            {{ t('about.vision.1.tag') }}
          </div>
          <h3 class="mb-6 text-3xl font-bold text-[var(--color-text-100)]">
            {{ t('about.vision.1.title') }}
          </h3>
          <div
            class="space-y-4 text-sm leading-loose text-[var(--color-text-200)] opacity-90"
          >
            <p>
              {{ t('about.vision.1.content1') }}
            </p>
            <p class="font-bold text-[var(--color-primary-100)]">
              {{ t('about.vision.1.highlight') }}
            </p>
          </div>
        </div>
        <div
          class="mica-card flex items-center justify-center bg-gradient-to-br from-[var(--color-primary-100)]/15 to-transparent py-16 md:col-span-5"
        >
          <span class="animate-float text-8xl">🌐</span>
        </div>
      </section>

      <section
        class="mb-12 grid grid-cols-1 items-center gap-8 md:grid-cols-12"
      >
        <div
          class="mica-card order-2 flex items-center justify-center bg-gradient-to-bl from-blue-500/15 to-transparent py-16 md:order-1 md:col-span-5"
        >
          <span class="text-8xl">👵</span>
        </div>
        <div
          class="mica-card order-1 border-r-4 border-r-blue-500/30 p-12 md:order-2 md:col-span-7"
        >
          <div
            class="mb-4 font-mono text-xs tracking-widest text-blue-500 uppercase"
          >
            {{ t('about.vision.2.tag') }}
          </div>
          <h3 class="mb-6 text-3xl font-bold text-[var(--color-text-100)]">
            {{ t('about.vision.2.title') }}
          </h3>
          <div
            class="space-y-4 text-sm leading-loose text-[var(--color-text-200)] opacity-90"
          >
            <p>
              {{ t('about.vision.2.content1') }}
            </p>
            <p class="font-bold text-blue-500">
              {{ t('about.vision.2.highlight') }}
            </p>
          </div>
        </div>
      </section>

      <section
        class="mica-card mb-12 border-l-4 border-l-[var(--color-primary-100)] bg-gradient-to-r from-[var(--color-primary-100)]/10 via-transparent to-transparent p-12"
      >
        <div class="flex flex-col items-center gap-12 md:flex-row">
          <div class="flex-1">
            <div class="mb-4 font-mono text-xs text-[var(--color-primary-100)]">
              {{ t('about.vision.3.tag') }}
            </div>
            <h3
              class="mb-8 text-4xl font-bold text-[var(--color-text-100)] italic"
            >
              {{ t('about.vision.3.title') }}
            </h3>
            <p
              class="mb-6 text-base leading-relaxed text-[var(--color-text-200)] opacity-90"
            >
              {{ t('about.vision.3.content1') }}
            </p>
          </div>
          <div class="text-[140px] drop-shadow-2xl">🚨</div>
        </div>
      </section>

      <section class="mb-12">
        <div class="mb-10 text-center">
          <h3 class="text-2xl font-bold text-[var(--color-text-100)]">
            {{ t('about.ecosystem.title') }}
          </h3>
          <p class="mt-2 text-xs tracking-widest uppercase opacity-40">
            {{ t('about.ecosystem.subtitle') }}
          </p>
        </div>

        <div class="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div class="mica-card p-8 lg:col-span-5">
            <h4 class="mb-6 flex items-center gap-2 text-sm font-bold">
              <span class="relative flex h-2 w-2">
                <span
                  class="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"
                ></span>
                <span
                  class="relative inline-flex h-2 w-2 rounded-full bg-green-500"
                ></span>
              </span>
              {{ t('about.ecosystem.hospitals.title') }}
            </h4>
            <div class="space-y-3">
              <div
                v-for="h in pendingHospitals"
                :key="h.name"
                class="flex items-center justify-between rounded-2xl border border-white/10 bg-white/10 p-4 transition-all hover:border-[var(--color-primary-100)]/30"
              >
                <span class="text-xs text-[var(--color-text-100)]">{{
                  h.name
                }}</span>
                <span
                  class="rounded-full border border-[var(--color-primary-100)]/30 px-2 py-0.5 text-[9px] font-bold text-[var(--color-primary-100)] uppercase"
                  >{{ h.status }}</span
                >
              </div>
            </div>
          </div>

          <div
            class="mica-card bg-gradient-to-br from-[var(--color-primary-100)]/5 to-transparent p-10 lg:col-span-7"
          >
            <h4 class="mb-6 text-2xl font-bold text-[var(--color-text-100)]">
              {{ t('about.ecosystem.invite.title') }}
            </h4>
            <p
              class="mb-8 text-sm leading-loose text-[var(--color-text-200)] opacity-90"
            >
              {{ t('about.ecosystem.invite.content') }}
            </p>
            <div class="flex gap-4">
              <button
                class="btn btn-primary rounded-2xl px-10 shadow-[var(--color-primary-100)]/20 shadow-lg"
              >
                {{ t('about.ecosystem.invite.apply') }}
              </button>
              <button
                class="btn btn-ghost rounded-2xl border border-white/20 px-6"
              >
                {{ t('about.ecosystem.invite.download') }}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section class="mica-card mb-12 overflow-hidden">
        <div
          class="flex items-end justify-between border-b border-white/10 bg-white/5 p-10"
        >
          <div>
            <h3 class="text-xl font-bold text-[var(--color-text-100)]">
              {{ t('about.growth.title') }}
            </h3>
            <p class="text-[10px] tracking-tighter uppercase opacity-40">
              {{ t('about.growth.subtitle') }}
            </p>
          </div>
          <div class="text-right">
            <span class="text-3xl font-bold text-[var(--color-primary-100)]"
              >5,800+</span
            >
            <span
              class="ml-2 text-xs text-[var(--color-text-200)] opacity-50"
              >{{ t('about.growth.activeUsers') }}</span
            >
          </div>
        </div>
        <div class="p-8">
          <div ref="chartRef" class="h-[320px] w-full"></div>
        </div>
      </section>

      <footer class="mica-card mb-12 p-12 text-center">
        <h4
          class="mb-6 text-lg font-bold tracking-[0.2em] text-[var(--color-text-100)] uppercase"
        >
          {{ t('about.footer.mission') }}
        </h4>
        <p
          class="mx-auto mb-8 max-w-lg text-sm text-[var(--color-text-200)] opacity-60"
        >
          📧 contact@nitinol.med · 📍 {{ t('about.footer.location') }}
        </p>
        <div class="text-[10px] tracking-[0.5em] uppercase opacity-20">
          {{ t('about.footer.project') }}
        </div>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.about-wrapper {
  width: 100%;
  padding: 60px 0;
}
.main-container {
  width: 980px;
  margin: 0 auto;
}

/* --- 核心修改：加深云母卡片背景色与质感 --- */
.mica-card {
  position: relative;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.45) 0%,
    /* 增加起始不透明度 */ rgba(255, 255, 255, 0.25) 100% /* 增加结束不透明度 */
  );
  backdrop-filter: blur(24px) saturate(1.8); /* 增加模糊度 */
  -webkit-backdrop-filter: blur(24px) saturate(1.8);
  border: 1px solid rgba(255, 255, 255, 0.4); /* 强化描边 */
  border-radius: 40px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.04);
}

.dark .mica-card {
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.12) 0%,
    /* 深色模式下也略微加深 */ rgba(255, 255, 255, 0.06) 100%
  );
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.brand-title {
  font-family: var(--font-heading-en);
  font-size: 7.5rem;
  font-weight: bold;
  letter-spacing: -4px;
  background: linear-gradient(to bottom, var(--color-text-100), transparent);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  line-height: 1.1;
}

.badge-tag {
  display: inline-block;
  padding: 6px 16px;
  background: var(--color-primary-100);
  color: white;
  border-radius: 100px;
  font-size: 10px;
  font-weight: bold;
  letter-spacing: 3px;
  margin-bottom: 24px;
}

.animate-float {
  animation: float 6s ease-in-out infinite;
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-20px);
  }
}

@media (max-width: 1000px) {
  .main-container {
    width: 92%;
  }
  .brand-title {
    font-size: 4rem;
  }
}
</style>
