<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

interface Point {
  x: number
  y: number
  wave: number
  cursor: {
    y: number
    vy: number
    x: number
    vx: number
  }
}

interface MouseState {
  x: number
  y: number
  sx: number
  sy: number
  lx: number
  ly: number
  vs: number
  angle: number
  set: boolean
}

const svgRef = ref<SVGSVGElement | null>(null)
const redPathRef = ref<SVGPathElement | null>(null)
const bluePathRef = ref<SVGPathElement | null>(null)
const containerRef = ref<HTMLDivElement | null>(null)

const redPoints = ref<Point[]>([])
const bluePoints = ref<Point[]>([])
const mouse = ref<MouseState>({
  x: -1000,
  y: 0,
  sx: 0,
  sy: 0,
  lx: 0,
  ly: 0,
  vs: 0,
  angle: 0,
  set: false,
})

const width = ref(0)
const height = ref(0)
const centerY = ref(0)
const time = ref(0)
let animationId: number | null = null

// 初始化线条
const createLines = () => {
  redPoints.value = []
  bluePoints.value = []

  const gap = 5
  const extra = 50
  const count = Math.ceil(width.value / gap) + extra * 2
  const startX = -extra * gap

  // 红线在中间
  for (let i = 0; i <= count; i++) {
    redPoints.value.push({
      x: startX + gap * i,
      y: centerY.value,
      wave: 0,
      cursor: { y: 0, vy: 0, x: 0, vx: 0 },
    })
  }

  // 蓝线在红线向上5px
  for (let i = 0; i <= count; i++) {
    bluePoints.value.push({
      x: startX + gap * i,
      y: centerY.value - 5,
      wave: 0,
      cursor: { y: 0, vy: 0, x: 0, vx: 0 },
    })
  }
}

// 调整大小
const resize = () => {
  if (!containerRef.value) return
  const rect = containerRef.value.getBoundingClientRect()
  width.value = rect.width
  height.value = rect.height
  centerY.value = rect.height / 2

  createLines()
}

// 更新鼠标位置
const updateMouse = (x: number, y: number) => {
  mouse.value.x = x
  mouse.value.y = y

  if (!mouse.value.set) {
    mouse.value.sx = x
    mouse.value.sy = y
    mouse.value.lx = x
    mouse.value.ly = y
    mouse.value.set = true
  }
}

// 更新鼠标速度
const updateMouseVelocity = () => {
  const m = mouse.value

  m.sx += (m.x - m.sx) * 0.15
  m.sy += (m.y - m.sy) * 0.15

  const dx = m.x - m.lx
  const dy = m.y - m.ly
  const speed = Math.sqrt(dx * dx + dy * dy)

  m.vs += (speed - m.vs) * 0.1
  m.vs = Math.min(m.vs, 100)

  if (speed > 0.1) {
    m.angle = Math.atan2(dy, dx)
  }

  m.lx = m.x
  m.ly = m.y
}

// 更新点位置
const updatePoints = (points: Point[], isBlue: boolean) => {
  const m = mouse.value
  time.value += 0.05

  points.forEach((p) => {
    // 波浪动画
    if (isBlue) {
      // 蓝线：更快的波动，不同的频率
      const wave1 = Math.sin(p.x * 0.015 + time.value * 0.7) * 12
      const wave2 = Math.sin(p.x * 0.025 + time.value * 0.4) * 6
      const wave3 = Math.cos(p.x * 0.008 + time.value * 0.3) * 4
      p.wave = wave1 + wave2 + wave3
    } else {
      // 红线：较慢的波动
      const wave1 = Math.sin(p.x * 0.01 + time.value * 0.5) * 15
      const wave2 = Math.sin(p.x * 0.02 + time.value * 0.3) * 8
      const wave3 = Math.cos(p.x * 0.005 + time.value * 0.2) * 5
      p.wave = wave1 + wave2 + wave3
    }

    // 鼠标交互
    const dx = p.x - m.sx
    const dy = p.y - m.sy
    const dist = Math.sqrt(dx * dx + dy * dy)
    const range = Math.max(200, m.vs * 5)

    if (dist < range) {
      const influence = 1 - dist / range
      const smoothInfluence = influence * influence * (3 - 2 * influence)
      const force = smoothInfluence * m.vs * 0.1

      p.cursor.vx += Math.cos(m.angle) * force * 0.5
      p.cursor.vy += Math.sin(m.angle) * force * 0.5
      p.cursor.vy += (m.sy - p.y) * smoothInfluence * 0.02
    }

    // 弹性回弹
    p.cursor.vy += (0 - p.cursor.y) * 0.03
    p.cursor.vx += (0 - p.cursor.x) * 0.03

    // 摩擦力
    p.cursor.vy *= 0.92
    p.cursor.vx *= 0.92

    // 更新位置
    p.cursor.y += p.cursor.vy
    p.cursor.x += p.cursor.vx

    // 限制最大偏移
    const maxOffset = 150
    p.cursor.y = Math.max(-maxOffset, Math.min(maxOffset, p.cursor.y))
    p.cursor.x = Math.max(-maxOffset, Math.min(maxOffset, p.cursor.x))
  })
}

// 绘制线条
const drawLine = (points: Point[], path: SVGPathElement | null) => {
  if (!points.length || !path) return

  let d = ''

  for (let i = 0; i < points.length; i++) {
    const p = points[i]
    const finalY = p.y + p.wave + p.cursor.y
    const finalX = p.x + p.cursor.x

    if (i === 0) {
      d += `M ${finalX.toFixed(1)} ${finalY.toFixed(1)}`
    } else {
      const prev = points[i - 1]
      const prevY = prev.y + prev.wave + prev.cursor.y
      const prevX = prev.x + prev.cursor.x
      const cpX = (prevX + finalX) / 2
      const cpY = (prevY + finalY) / 2
      d += ` Q ${cpX.toFixed(1)} ${cpY.toFixed(1)} ${finalX.toFixed(1)} ${finalY.toFixed(1)}`
    }
  }

  path.setAttribute('d', d)
}

// 动画循环
const tick = () => {
  updateMouseVelocity()

  // 更新两条线的点
  updatePoints(redPoints.value, false)
  updatePoints(bluePoints.value, true)

  // 绘制两条线
  drawLine(redPoints.value, redPathRef.value)
  drawLine(bluePoints.value, bluePathRef.value)

  animationId = requestAnimationFrame(tick)
}

// 事件处理
const handleResize = () => {
  resize()
}

const handleMouseMove = (e: MouseEvent) => {
  updateMouse(e.clientX, e.clientY)
}

const handleTouchMove = (e: TouchEvent) => {
  const touch = e.touches[0]
  updateMouse(touch.clientX, touch.clientY)
}

onMounted(() => {
  resize()

  window.addEventListener('resize', handleResize)
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('touchmove', handleTouchMove, { passive: true })

  animationId = requestAnimationFrame(tick)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('touchmove', handleTouchMove)

  if (animationId) {
    cancelAnimationFrame(animationId)
  }
})
</script>

<template>
  <div ref="containerRef" class="double-wave-container">
    <svg ref="svgRef" class="wave-svg">
      <!-- 红线 - 使用主题色 primary -->
      <path ref="redPathRef" class="wave-line wave-red" />
      <!-- 蓝线 - 使用主题色 accent -->
      <path ref="bluePathRef" class="wave-line wave-blue" />
    </svg>
  </div>
</template>

<style scoped>
.double-wave-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.wave-svg {
  display: block;
  width: 100%;
  height: 100%;
}

.wave-line {
  fill: none;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* 红线 - 使用主题色 --color-primary-100 */
.wave-red {
  stroke: var(--color-primary-100);
  filter: drop-shadow(0 0 8px var(--color-primary-100))
          drop-shadow(0 0 16px var(--color-primary-200));
  opacity: 0.8;
}

/* 蓝线 - 使用主题色 --color-accent-100 */
.wave-blue {
  stroke: var(--color-accent-100);
  filter: drop-shadow(0 0 8px var(--color-accent-100))
          drop-shadow(0 0 16px var(--color-accent-200));
  opacity: 0.8;
}

/* 深色模式下线条更亮 */
.dark .wave-red {
  opacity: 1;
  filter: drop-shadow(0 0 10px var(--color-primary-100))
          drop-shadow(0 0 20px var(--color-primary-200))
          drop-shadow(0 0 30px var(--color-primary-300));
}

.dark .wave-blue {
  opacity: 1;
  filter: drop-shadow(0 0 10px var(--color-accent-100))
          drop-shadow(0 0 20px var(--color-accent-200));
}
</style>
