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
  <div
    class="fixed inset-0 top-[64px] flex items-center justify-center overflow-hidden px-4 sm:px-6 lg:px-8"
  >
    <!-- 404 内容 -->
    <div class="w-full max-w-md origin-center scale-80">
      <!-- 云母卡片 -->
      <div class="mica-card rounded-2xl p-8 text-center sm:p-12">
        <!-- 404 数字 -->
        <div class="relative mb-6">
          <h1
            class="font-heading-en text-[90px] leading-none font-bold text-[var(--color-primary-100)] opacity-20 select-none sm:text-[135px]"
          >
            404
          </h1>
          <div class="absolute inset-0 flex items-center justify-center">
            <span
              class="font-heading-en text-5xl font-bold text-[var(--color-primary-100)] sm:text-6xl"
            >
              404
            </span>
          </div>
        </div>

        <!-- 错误信息 -->
        <h2
          class="font-chinese mb-3 text-xl font-bold text-[var(--color-text-100)] sm:text-2xl"
        >
          {{ t('notfound.title') }}
        </h2>
        <p
          class="font-chinese mx-auto mb-8 max-w-sm text-sm text-[var(--color-text-200)] sm:text-base"
        >
          {{ t('notfound.description') }}
        </p>

        <!-- 操作按钮 -->
        <div
          class="flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <!-- 返回首页 -->
          <button
            @click="goHome"
            class="flex w-full transform items-center justify-center gap-2 rounded-lg bg-[var(--color-primary-100)] px-6 py-2.5 text-sm font-semibold text-white shadow-[var(--color-primary-100)]/30 shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-primary-200)] hover:shadow-[var(--color-primary-100)]/40 hover:shadow-lg sm:w-auto"
          >
            <svg
              class="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            {{ t('notfound.backHome') }}
          </button>

          <!-- 返回上一页 -->
          <button
            @click="goBack"
            class="flex w-full transform items-center justify-center gap-2 rounded-lg border border-white/20 bg-black/[0.04] px-6 py-2.5 text-sm font-semibold text-[var(--color-text-100)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/[0.08] sm:w-auto dark:border-white/10 dark:bg-white/10 dark:hover:bg-white/20"
          >
            <svg
              class="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            {{ t('notfound.goBack') }}
          </button>
        </div>

        <!-- 装饰性元素 -->
        <div class="mt-8 flex items-center justify-center gap-6 opacity-50">
          <div
            class="h-px w-12 bg-gradient-to-r from-transparent to-[var(--color-text-200)]/30"
          ></div>
          <svg
            class="h-6 w-6 text-[var(--color-primary-100)]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.5"
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <div
            class="h-px w-12 bg-gradient-to-l from-transparent to-[var(--color-text-200)]/30"
          ></div>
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
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}
</style>
