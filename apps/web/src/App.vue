<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import BottomNav from '@/components/layout/BottomNav.vue'
import { useAuthStore, usePrefsStore } from '@/stores/auth'
import ToastHost from '@/ui/ToastHost.vue'

const auth = useAuthStore()
const prefs = usePrefsStore()
const route = useRoute()

onMounted(() => {
  auth.fetchMe().catch(() => {})
})
</script>

<template>
  <div class="flex min-h-screen flex-col bg-surface text-ink-800 dark:text-ink-100">
    <AppHeader />
    <main class="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-28 md:pb-10">
      <!-- 路由切换动画用纯 CSS keyframes（组件随 route 重建即重放），不依赖 JS 过渡钩子 -->
      <RouterView v-slot="{ Component }">
        <component :is="Component" :key="route.fullPath" class="page-anim" />
      </RouterView>
    </main>
    <AppFooter class="hidden md:block" />
    <BottomNav class="md:hidden" />
    <ToastHost />
  </div>
</template>
