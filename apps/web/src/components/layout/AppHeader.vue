<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Sun, Moon, LetterText, LogOut, UserRound, Menu, X } from 'lucide-vue-next'
import { useAuthStore, usePrefsStore } from '@/stores/auth'
import BrandMark from '@/components/BrandMark.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const prefs = usePrefsStore()
const mobileOpen = ref(false)
const menuOpen = ref(false)
const menuEl = ref<HTMLElement | null>(null)

const links = [
  { to: '/', label: '首页' },
  { to: '/appointment', label: '预约挂号' },
  { to: '/chat', label: '问诊助手' },
  { to: '/about', label: '关于' }
]

function isActive(to: string) {
  return to === '/' ? route.path === '/' : route.path.startsWith(to)
}

function toggleElderly() {
  prefs.setElderly(!prefs.elderly)
}

async function logout() {
  await auth.logout()
  menuOpen.value = false
  router.push('/')
}

function onClickOutside(e: MouseEvent) {
  if (menuOpen.value && menuEl.value && !menuEl.value.contains(e.target as Node)) menuOpen.value = false
}
onMounted(() => document.addEventListener('click', onClickOutside))
onBeforeUnmount(() => document.removeEventListener('click', onClickOutside))
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-ink-100/80 bg-surface/85 backdrop-blur-md dark:border-white/8">
    <nav class="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
      <RouterLink to="/" class="flex items-center gap-2.5">
        <BrandMark class="h-9 w-9" />
        <span class="flex flex-col leading-tight">
          <span class="text-lg font-bold tracking-wide text-ink-900 dark:text-white">涅缇诺</span>
          <span class="text-[10px] font-medium tracking-[0.18em] text-brand-600 dark:text-brand-300">NITINOL · 医疗智能助理</span>
        </span>
      </RouterLink>

      <div class="mx-auto hidden items-center gap-1 md:flex">
        <RouterLink
          v-for="l in links"
          :key="l.to"
          :to="l.to"
          class="rounded-[var(--radius-control)] px-3.5 py-2 text-sm font-medium transition-colors"
          :class="isActive(l.to) ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200' : 'text-ink-500 hover:bg-ink-100/70 hover:text-ink-800 dark:text-ink-300 dark:hover:bg-white/8 dark:hover:text-white'"
        >
          {{ l.label }}
        </RouterLink>
      </div>

      <div class="ml-auto flex items-center gap-1.5">
        <!-- 主题：深/浅两态，未手动选过则跟随系统 -->
        <button
          class="btn btn-ghost h-9 w-9 !px-0"
          :title="prefs.isDark ? '切换到浅色模式' : '切换到深色模式'"
          @click="prefs.toggleTheme()"
        >
          <Sun v-if="prefs.isDark" class="h-4.5 w-4.5" />
          <Moon v-else class="h-4.5 w-4.5" />
        </button>
        <!-- 适老化 -->
        <button
          class="btn btn-ghost h-9 !px-2.5 font-bold"
          :class="prefs.elderly ? 'text-brand-600 dark:text-brand-300' : ''"
          title="大字模式（适老化）"
          @click="toggleElderly"
        >
          <LetterText class="h-4.5 w-4.5" />Aa
          <span v-if="prefs.elderly" class="badge badge-brand elder-hide">大字</span>
        </button>

        <!-- 用户 -->
        <template v-if="auth.isLoggedIn">
          <div ref="menuEl" class="relative hidden md:block">
            <button class="btn btn-ghost gap-2 !px-2" @click="menuOpen = !menuOpen">
              <span class="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700 dark:bg-brand-900 dark:text-brand-200">
                {{ auth.displayName.slice(0, 1) }}
              </span>
              <span class="max-w-24 truncate text-sm">{{ auth.displayName }}</span>
            </button>
            <div v-if="menuOpen" class="card menu-anim absolute right-0 mt-2 w-44 overflow-hidden p-1.5">
              <RouterLink to="/profile" class="btn btn-ghost w-full justify-start" @click="menuOpen = false">
                <UserRound class="h-4 w-4" /> 个人中心
              </RouterLink>
              <button class="btn btn-ghost w-full justify-start text-danger dark:text-red-300" @click="logout">
                <LogOut class="h-4 w-4" /> 退出登录
              </button>
            </div>
          </div>
          <RouterLink to="/profile" class="btn btn-ghost md:hidden">我的</RouterLink>
        </template>
        <template v-else>
          <RouterLink to="/login" class="btn btn-ghost hidden md:inline-flex">登录</RouterLink>
          <RouterLink to="/login?mode=register" class="btn btn-primary hidden md:inline-flex">免费注册</RouterLink>
        </template>

        <!-- 移动端菜单 -->
        <button class="btn btn-ghost h-9 w-9 !px-0 md:hidden" @click="mobileOpen = !mobileOpen">
          <component :is="mobileOpen ? X : Menu" class="h-5 w-5" />
        </button>
      </div>
    </nav>

    <!-- 移动端下拉 -->
    <div v-if="mobileOpen" class="menu-anim border-t border-ink-100 bg-surface px-4 py-3 md:hidden dark:border-white/8">
      <div class="flex flex-col gap-1">
        <RouterLink v-for="l in links" :key="l.to" :to="l.to" class="btn btn-ghost justify-start" @click="mobileOpen = false">
          {{ l.label }}
        </RouterLink>
        <RouterLink v-if="!auth.isLoggedIn" to="/login" class="btn btn-primary justify-start" @click="mobileOpen = false">
          登录 / 注册
        </RouterLink>
      </div>
    </div>
  </header>
</template>

<style scoped>
.menu-anim {
  animation: menu-in 0.18s var(--ease-out-quart);
}
@keyframes menu-in {
  from {
    opacity: 0;
    transform: translateY(-6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
