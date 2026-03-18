<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useI18n } from '@/composables/useI18n'

const router = useRouter()
const { t } = useI18n()

// 返回首页
const goHome = () => {
  router.push('/')
}

// 返回上一页
const goBack = () => {
  router.back()
}
</script>

<template>
  <div class="fixed inset-0 top-[64px] flex items-center justify-center overflow-hidden px-4 sm:px-6 lg:px-8">
    <!-- 404 内容 -->
    <div class="w-full max-w-md origin-center scale-80">
      <!-- 云母卡片 -->
      <div class="mica-card rounded-2xl p-8 sm:p-12 text-center">
        <!-- 404 数字 -->
        <div class="relative mb-6">
          <h1 class="font-heading-en text-[90px] sm:text-[135px] font-bold leading-none text-[var(--color-primary-100)] opacity-20 select-none">
            404
          </h1>
          <div class="absolute inset-0 flex items-center justify-center">
            <span class="font-heading-en text-5xl sm:text-6xl font-bold text-[var(--color-primary-100)]">
              404
            </span>
          </div>
        </div>

        <!-- 错误信息 -->
        <h2 class="font-chinese text-xl sm:text-2xl font-bold text-[var(--color-text-100)] mb-3">
          {{ t('notfound.title') }}
        </h2>
        <p class="font-chinese text-sm sm:text-base text-[var(--color-text-200)] mb-8 max-w-sm mx-auto">
          {{ t('notfound.description') }}
        </p>

        <!-- 操作按钮 -->
        <div class="flex flex-col sm:flex-row items-center justify-center gap-3">
          <!-- 返回首页 -->
          <button
            @click="goHome"
            class="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-[var(--color-primary-100)] text-white font-semibold text-sm shadow-md shadow-[var(--color-primary-100)]/30 hover:bg-[var(--color-primary-200)] hover:shadow-lg hover:shadow-[var(--color-primary-100)]/40 transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            {{ t('notfound.backHome') }}
          </button>

          <!-- 返回上一页 -->
          <button
            @click="goBack"
            class="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-black/[0.04] dark:bg-white/10 border border-white/20 dark:border-white/10 text-[var(--color-text-100)] font-semibold text-sm hover:bg-black/[0.08] dark:hover:bg-white/20 transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            {{ t('notfound.goBack') }}
          </button>
        </div>

        <!-- 装饰性元素 -->
        <div class="mt-8 flex items-center justify-center gap-6 opacity-50">
          <div class="w-12 h-px bg-gradient-to-r from-transparent to-[var(--color-text-200)]/30"></div>
          <svg class="w-6 h-6 text-[var(--color-primary-100)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div class="w-12 h-px bg-gradient-to-l from-transparent to-[var(--color-text-200)]/30"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 云母卡片效果 - 高透明度，低模糊，透出背景光 */
.mica-card {
  position: relative;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.25) 0%,
    rgba(255, 255, 255, 0.15) 50%,
    rgba(255, 255, 255, 0.08) 100%
  );
  backdrop-filter: blur(8px) saturate(1.2);
  -webkit-backdrop-filter: blur(8px) saturate(1.2);
  border: 1px solid rgba(255, 255, 255, 0.25);
  box-shadow:
    0 2px 16px rgba(0, 0, 0, 0.06),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
}

.dark .mica-card {
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.08) 0%,
    rgba(255, 255, 255, 0.05) 50%,
    rgba(255, 255, 255, 0.02) 100%
  );
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow:
    0 2px 16px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

/* 404 数字动画 */
h1.font-heading-en {
  animation: float 6s ease-in-out infinite;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}
</style>
