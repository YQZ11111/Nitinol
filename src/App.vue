<script setup lang="ts">
import { RouterView } from 'vue-router'
import { ref, onMounted, onUnmounted } from 'vue'

interface Star {
  id: number
  x: number
  y: number
  size: number
  color: 'red' | 'blue'
  phase: 'appearing' | 'visible' | 'disappearing' | 'hidden'
  opacity: number
  scale: number
  nextPhaseTime: number
}

const stars = ref<Star[]>([])
const starIdCounter = ref(0)

// 每 60000 平方像素一颗星星的密度
const STAR_DENSITY = 1 / 60000

// 计算当前应该有多少颗星星
const calculateStarCount = () => {
  const width = window.innerWidth
  const height = window.innerHeight
  const area = width * height
  return Math.max(10, Math.floor(area * STAR_DENSITY))
}

// 生成随机星星
const generateStar = (baseTime: number = Date.now()): Star => {
  return {
    id: starIdCounter.value++,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 4 + 2, // 2-6px
    color: Math.random() > 0.5 ? 'red' : 'blue',
    phase: 'hidden',
    opacity: 0,
    scale: 0,
    nextPhaseTime: baseTime + Math.random() * 5000, // 0-5秒后开始出现，更分散
  }
}

// 初始化星星
const initStars = () => {
  const baseTime = Date.now()
  const starCount = calculateStarCount()
  stars.value = [] // 清空现有星星
  for (let i = 0; i < starCount; i++) {
    // 让星星的初始出现时间分散在0-20秒内
    stars.value.push(generateStar(baseTime + Math.random() * 5000))
  }
}

// 窗口大小改变时重新计算星星数量
const handleResize = () => {
  const newCount = calculateStarCount()
  const currentCount = stars.value.length

  if (newCount > currentCount) {
    // 需要添加更多星星
    const baseTime = Date.now()
    for (let i = currentCount; i < newCount; i++) {
      stars.value.push(generateStar(baseTime + Math.random() * 5000))
    }
  } else if (newCount < currentCount) {
    // 需要减少星星数量
    stars.value = stars.value.slice(0, newCount)
  }
}

// 动画循环
let animationId: number | null = null

const animate = () => {
  const now = Date.now()

  stars.value.forEach((star) => {
    if (now < star.nextPhaseTime) return

    switch (star.phase) {
      case 'hidden':
        // 开始出现
        star.phase = 'appearing'
        star.nextPhaseTime = now + 500 // 出现动画500ms
        break

      case 'appearing':
        // 出现完成，开始停留
        star.phase = 'visible'
        star.opacity = 1
        star.scale = 1
        star.nextPhaseTime = now + 1000 // 停留1秒
        break

      case 'visible':
        // 停留结束，开始消失
        star.phase = 'disappearing'
        star.nextPhaseTime = now + 500 // 消失动画500ms
        break

      case 'disappearing':
        // 完全消失，重置为隐藏状态，随机时间后再次出现
        star.phase = 'hidden'
        star.opacity = 0
        star.scale = 0
        // 随机新位置
        star.x = Math.random() * 100
        star.y = Math.random() * 100
        star.size = Math.random() * 6 + 4
        star.color = Math.random() > 0.5 ? 'red' : 'blue'
        star.nextPhaseTime = now + 1000 + Math.random() * 2000 // 1-3秒后再次出现
        break
    }
  })

  animationId = requestAnimationFrame(animate)
}

// 计算星星当前样式
const getStarStyle = (star: Star) => {
  const now = Date.now()
  let opacity = star.opacity
  let scale = star.scale

  if (star.phase === 'appearing') {
    const progress = Math.min((now - (star.nextPhaseTime - 800)) / 800, 1)
    // 缓动函数 ease-out
    const easeOut = 1 - Math.pow(1 - progress, 3)
    opacity = easeOut
    scale = easeOut
  } else if (star.phase === 'disappearing') {
    const progress = Math.min((now - (star.nextPhaseTime - 800)) / 800, 1)
    // 缓动函数 ease-in
    const easeIn = progress * progress
    opacity = 1 - easeIn
    scale = 1 - easeIn * 0.5
  } else if (star.phase === 'visible') {
    opacity = 1
    scale = 1
  } else {
    opacity = 0
    scale = 0
  }

  return {
    left: `${star.x}%`,
    top: `${star.y}%`,
    width: `${star.size}px`,
    height: `${star.size}px`,
    opacity: opacity,
    transform: `scale(${scale})`,
  }
}

onMounted(() => {
  initStars()
  animate()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <div class="app-background">
    <!-- 双线波纹背景 -->
    <DoubleWave />

    <!-- 闪烁星星背景 -->
    <div class="stars-container">
      <i
        v-for="star in stars"
        :key="star.id"
        class="iconfont OK-shizixing star"
        :class="[`star-${star.color}`]"
        :style="getStarStyle(star)"
      />
    </div>

    <MainHeader />
    <RouterView />
  </div>
</template>

<style scoped>
.app-background {
  min-height: 100vh;
  position: relative;
  background: linear-gradient(
    135deg,
    var(--color-bg-100) 0%,
    var(--color-bg-200) 50%,
    var(--color-bg-300) 100%
  );
}

/* 深色模式背景 */
.dark .app-background {
  background: linear-gradient(
    135deg,
    var(--color-bg-100) 0%,
    var(--color-bg-200) 50%,
    var(--color-bg-300) 100%
  );
}

/* 星星容器 */
.stars-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

/* 星星样式 */
.star {
  position: absolute;
  transition: none;
  will-change: transform, opacity;
  font-size: inherit;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 红色星星 - 使用 --color-primary-100 */
.star-red {
  color: rgba(255, 107, 107, 0.9);
  text-shadow:
    0 0 8px rgba(255, 107, 107, 0.8),
    0 0 16px rgba(255, 107, 107, 0.4);
}

/* 蓝色星星 - 使用 --color-accent-100 */
.star-blue {
  color: rgba(0, 255, 255, 0.9);
  text-shadow:
    0 0 8px rgba(0, 255, 255, 0.8),
    0 0 16px rgba(0, 255, 255, 0.4);
}

/* 深色模式下星星更亮 */
.dark .star-red {
  color: rgba(255, 107, 107, 1);
  text-shadow:
    0 0 10px rgba(255, 107, 107, 1),
    0 0 20px rgba(255, 107, 107, 0.6),
    0 0 30px rgba(255, 107, 107, 0.3);
}

.dark .star-blue {
  color: rgba(0, 255, 255, 1);
  text-shadow:
    0 0 10px rgba(0, 255, 255, 1),
    0 0 20px rgba(0, 255, 255, 0.6),
    0 0 30px rgba(0, 255, 255, 0.3);
}

/* 确保内容在星星背景之上 */
:deep(MainHeader),
:deep(RouterView) {
  position: relative;
  z-index: 1;
}
</style>
