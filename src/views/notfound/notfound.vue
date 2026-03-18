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
  <div class="min-h-screen relative overflow-hidden flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
    <!-- 背景装饰 -->
    <div class="absolute inset-0 -z-10">
      <div class="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[var(--color-bg-100)] via-[var(--color-bg-200)] to-[var(--color-bg-300)]"></div>
      <!-- 装饰性光晕 -->
      <div class="absolute top-1/3 left-1/3 w-[500px] h-[500px] bg-[var(--color-primary-100)]/10 rounded-full blur-3xl"></div>
      <div class="absolute bottom-1/3 right-1/3 w-96 h-96 bg-[var(--color-accent-100)]/10 rounded-full blur-3xl"></div>
      <!-- 网格背景 -->
      <div class="absolute inset-0 opacity-[0.03]" style="background-image: linear-gradient(var(--color-text-100) 1px, transparent 1px), linear-gradient(90deg, var(--color-text-100) 1px, transparent 1px); background-size: 50px 50px;"></div>
    </div>

    <!-- 404 内容 -->
    <div class="w-full max-w-2xl">
      <!-- 云母卡片 -->
      <div class="mica-card rounded-3xl p-10 sm:p-16 text-center">
        <!-- 404 数字 -->
        <div class="relative mb-8">
          <h1 class="font-heading-en text-[120px] sm:text-[180px] font-bold leading-none text-[var(--color-primary-100)] opacity-20 select-none">
            404
          </h1>
          <div class="absolute inset-0 flex items-center justify-center">
            <span class="font-heading-en text-6xl sm:text-8xl font-bold text-[var(--color-primary-100)]">
              404
            </span>
          </div>
        </div>

        <!-- 错误信息 -->
        <h2 class="font-chinese text-2xl sm:text-3xl font-bold text-[var(--color-text-100)] mb-4">
          {{ t('notfound.title') }}
        </h2>
        <p class="font-chinese text-base sm:text-lg text-[var(--color-text-200)] mb-10 max-w-md mx-auto">
          {{ t('notfound.description') }}
        </p>

        <!-- 操作按钮 -->
        <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
          <!-- 返回首页 -->
          <button
            @click="goHome"
            class="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[var(--color-primary-100)] text-white font-semibold text-base shadow-lg shadow-[var(--color-primary-100)]/30 hover:bg-[var(--color-primary-200)] hover:shadow-xl hover:shadow-[var(--color-primary-100)]/40 transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            {{ t('notfound.backHome') }}
          </button>

          <!-- 返回上一页 -->
          <button
            @click="goBack"
            class="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white/50 dark:bg-black/30 border border-white/30 dark:border-white/10 text-[var(--color-text-100)] font-semibold text-base hover:bg-white/70 dark:hover:bg-black/50 transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            {{ t('notfound.goBack') }}
          </button>
        </div>

        <!-- 装饰性元素 -->
        <div class="mt-12 flex items-center justify-center gap-8 opacity-50">
          <div class="w-16 h-px bg-gradient-to-r from-transparent to-[var(--color-text-200)]/30"></div>
          <svg class="w-8 h-8 text-[var(--color-primary-100)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div class="w-16 h-px bg-gradient-to-l from-transparent to-[var(--color-text-200)]/30"></div>
        </div>

        <!-- 帮助链接 -->
        <div class="mt-8 text-sm text-[var(--color-text-200)]">
          {{ t('notfound.needHelp') }}
          <RouterLink to="/about" class="text-[var(--color-primary-100)] hover:text-[var(--color-primary-200)] font-medium transition-colors ml-1">
            {{ t('notfound.contactUs') }}
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 云母卡片效果 */
.mica-card {
  position: relative;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.7) 0%,
    rgba(255, 255, 255, 0.5) 50%,
    rgba(255, 255, 255, 0.3) 100%
  );
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 
    0 4px 30px rgba(0, 0, 0, 0.1),
    0 1px 3px rgba(0, 0, 0, 0.05);
}

.dark .mica-card {
  background: linear-gradient(
    135deg,
    rgba(0, 0, 0, 0.6) 0%,
    rgba(0, 0, 0, 0.4) 50%,
    rgba(0, 0, 0, 0.2) 100%
  );
  border: 1px solid rgba(255, 255, 255, 0.1);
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
