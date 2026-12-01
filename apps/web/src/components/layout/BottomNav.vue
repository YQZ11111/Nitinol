<script setup lang="ts">
import { Home, CalendarPlus, MessageCircleHeart, UserRound } from 'lucide-vue-next'
import { useRoute } from 'vue-router'

const route = useRoute()
const tabs = [
  { to: '/', label: '首页', icon: Home },
  { to: '/appointment', label: '挂号', icon: CalendarPlus },
  { to: '/chat', label: '问诊', icon: MessageCircleHeart },
  { to: '/profile', label: '我的', icon: UserRound }
]

function isActive(to: string) {
  return to === '/' ? route.path === '/' : route.path.startsWith(to)
}
</script>

<template>
  <nav class="fixed inset-x-0 bottom-0 z-40 border-t border-ink-100/80 bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md dark:border-white/8">
    <div class="grid max-w-lg grid-cols-4 mx-auto">
      <RouterLink
        v-for="t in tabs"
        :key="t.to"
        :to="t.to"
        class="flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors"
        :class="isActive(t.to) ? 'text-brand-600 dark:text-brand-300' : 'text-ink-400'"
      >
        <component :is="t.icon" class="h-5 w-5" />
        {{ t.label }}
      </RouterLink>
    </div>
  </nav>
</template>
