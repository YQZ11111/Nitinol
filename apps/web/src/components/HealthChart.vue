<script setup lang="ts">
// ECharts 懒加载：按需注册折线图组件
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import * as echarts from 'echarts/core'
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([LineChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer])

const props = defineProps<{
  title: string
  unit?: string
  colors?: string[]
  series: { name: string; data: [string, number | null][] }[]
}>()

const el = ref<HTMLElement | null>(null)
let chart: echarts.ECharts | null = null

function render() {
  if (!el.value) return
  if (!chart) chart = echarts.init(el.value)
  const dark = document.documentElement.classList.contains('dark')
  const axisColor = dark ? '#4b586e' : '#8595ab'
  const splitColor = dark ? 'rgba(255,255,255,0.06)' : 'rgba(16,26,46,0.06)'
  chart.setOption(
    {
      animationDuration: 500,
      grid: { left: 44, right: 14, top: 36, bottom: 26 },
      tooltip: { trigger: 'axis' },
      legend: { top: 2, textStyle: { fontSize: 11, color: axisColor } },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        axisLabel: { fontSize: 10, color: axisColor, formatter: (v: string) => v.slice(5) },
        axisLine: { lineStyle: { color: splitColor } }
      },
      yAxis: {
        type: 'value',
        axisLabel: { fontSize: 10, color: axisColor },
        splitLine: { lineStyle: { color: splitColor } },
        scale: true
      },
      series: props.series.map((s, i) => ({
        name: s.name,
        type: 'line',
        smooth: true,
        symbolSize: 5,
        lineStyle: { width: 2.5, color: props.colors?.[i % (props.colors?.length ?? 1)] },
        itemStyle: { color: props.colors?.[i % (props.colors?.length ?? 1)] },
        data: s.data
      }))
    },
    true
  )
}

function onResize() {
  chart?.resize()
}

watch(
  () => props.series,
  async () => {
    await nextTick()
    render()
  },
  { deep: true }
)

// 深色切换时重渲染
watch(
  () => document.documentElement.classList.contains('dark'),
  async () => {
    await nextTick()
    render()
  }
)

onMounted(() => {
  render()
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  chart?.dispose()
  chart = null
})
</script>

<template>
  <div class="card">
    <div class="p-4">
      <div class="flex items-center justify-between">
        <h3 class="font-bold">{{ title }}</h3>
        <span class="text-xs text-ink-300">{{ unit }}</span>
      </div>
      <div ref="el" class="h-56 w-full" />
    </div>
  </div>
</template>
