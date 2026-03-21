<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useLocaleStore } from '@/stores/locale'
import { useI18n } from '@/composables/useI18n'
import NiAvatar from './NiAvatar.vue'

const router = useRouter()
const route = useRoute()
const localeStore = useLocaleStore()
const { t } = useI18n()

// 语言下拉菜单显示状态
const showLangDropdown = ref(false)

// 移动端菜单下拉显示状态
const showMobileMenu = ref(false)

// 切换语言
const switchLanguage = (lang: 'zh' | 'en') => {
  localeStore.setLocale(lang)
  showLangDropdown.value = false
}

// 品牌名称
const brandName = computed(() => {
  return localeStore.isZh ? '涅缇诺' : 'Nitinol'
})

// 深色/浅色模式
const isDarkMode = ref(false)

// 切换主题
const toggleTheme = () => {
  isDarkMode.value = !isDarkMode.value
  if (isDarkMode.value) {
    document.documentElement.classList.add('dark')
  } else {
    document.documentElement.classList.remove('dark')
  }
}

// 导航链接
const navLinks = computed(() => [
  { path: '/', label: t('nav.home') },
  { path: '/appointment', label: t('nav.appointment') },
  { path: '/ai', label: t('nav.ai') },
  { path: '/about', label: t('nav.about') },
])

// 用户登录状态
const isLoggedIn = ref(false)
const user = ref({
  nickname: '涅缇诺用户',
  avatar: '',
})

// 检查登录状态
const checkLoginStatus = () => {
  const loggedIn = localStorage.getItem('isLoggedIn')
  const userData = localStorage.getItem('userData')
  if (loggedIn === 'true') {
    isLoggedIn.value = true
    if (userData) {
      try {
        const parsed = JSON.parse(userData)
        user.value = { ...user.value, ...parsed }
      } catch {
        console.error('Failed to parse user data')
      }
    }
  } else {
    isLoggedIn.value = false
    user.value = {
      nickname: '涅缇诺用户',
      avatar: '',
    }
  }
}

// 页面加载时检查登录状态
onMounted(() => {
  checkLoginStatus()

  // 监听storage变化（用于跨标签页同步登录状态）
  window.addEventListener('storage', checkLoginStatus)
})

// 监听路由变化，每次路由切换时检查登录状态
watch(
  () => route.path,
  () => {
    checkLoginStatus()
  },
)

// 跳转到登录页
const goToLogin = () => {
  router.push('/login')
  showMobileMenu.value = false
}

// 跳转到个人中心
const goToProfile = () => {
  router.push('/profile')
  showMobileMenu.value = false
}

// 判断当前路由
const isActive = (path: string) => {
  return route.path === path
}

// 导航到指定页面
const navigateTo = (path: string) => {
  router.push(path)
  showMobileMenu.value = false
}
</script>

<template>
  <header
    class="fixed top-0 right-0 left-0 z-[60] h-16 border-b border-white/20 bg-white/70 backdrop-blur-xl dark:border-white/10 dark:bg-black/60"
    style="box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1)"
  >
    <nav
      class="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
    >
      <!-- 左侧：Logo、语言切换、主题切换 -->
      <div class="flex items-center gap-4">
        <!-- Logo -->
        <RouterLink to="/" class="group flex items-center gap-2">
          <NiAvatar size="md" rounded="lg" />
          <!-- 中文用 font-chinese，英文 Nitinol 用 font-heading-en (Frizon) -->
          <span
            v-if="localeStore.isZh"
            class="font-chinese text-xl font-bold tracking-wide text-[var(--color-primary-100)] transition-all duration-300 group-hover:text-[var(--color-primary-200)]"
          >
            {{ brandName }}
          </span>
          <span
            v-else
            class="font-heading-en text-xl font-bold tracking-wide text-[var(--color-primary-100)] transition-all duration-300 group-hover:text-[var(--color-primary-200)]"
          >
            {{ brandName }}
          </span>
        </RouterLink>

        <!-- 语言切换下拉菜单 -->
        <div class="relative">
          <button
            @click="showLangDropdown = !showLangDropdown"
            class="flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200 hover:bg-black/5 dark:hover:bg-white/10"
            :class="'text-[var(--color-text-100)]'"
          >
            <span>{{ localeStore.currentFlag }}</span>
            <span class="hidden sm:inline">{{ localeStore.currentLabel }}</span>
            <svg
              class="h-4 w-4 transition-transform duration-200"
              :class="{ 'rotate-180': showLangDropdown }"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>

          <!-- 语言下拉菜单 -->
          <Transition
            enter-active-class="transition-all duration-200 ease-out"
            enter-from-class="opacity-0 scale-95 -translate-y-2"
            enter-to-class="opacity-100 scale-100 translate-y-0"
            leave-active-class="transition-all duration-150 ease-in"
            leave-from-class="opacity-100 scale-100 translate-y-0"
            leave-to-class="opacity-0 scale-95 -translate-y-2"
          >
            <div
              v-if="showLangDropdown"
              class="lang-dropdown absolute top-full left-0 mt-2 w-36 overflow-hidden rounded-xl border shadow-2xl backdrop-blur-xl"
            >
              <button
                v-for="lang in localeStore.locales"
                :key="lang.code"
                @click="switchLanguage(lang.code)"
                class="lang-option relative z-10 flex w-full items-center gap-2 px-4 py-2.5 text-sm transition-all duration-200"
                :class="[
                  localeStore.currentLocale === lang.code
                    ? 'lang-option-active font-medium'
                    : '',
                ]"
              >
                <span>{{ lang.flag }}</span>
                <span>{{ lang.label }}</span>
              </button>
            </div>
          </Transition>
        </div>

        <!-- 主题切换按钮 - 使用图标字体 -->
        <button
          @click="toggleTheme"
          class="rounded-lg p-2 transition-all duration-200 hover:bg-black/5 dark:hover:bg-white/10"
          :class="'text-[var(--color-text-100)]'"
          :title="isDarkMode ? '切换到浅色模式' : '切换到深色模式'"
        >
          <!-- 浅色模式图标 -->
          <i
            v-if="isDarkMode"
            class="iconfont OK-qiehuan-qiansemoshi text-xl"
          ></i>
          <!-- 深色模式图标 -->
          <i v-else class="iconfont OK-shensemoshi text-xl"></i>
        </button>
      </div>

      <!-- 右侧：导航链接和用户区域 -->
      <div class="flex items-center gap-1 sm:gap-2">
        <!-- 导航链接 - 桌面端显示 -->
        <div class="hidden items-center gap-1 md:flex">
          <RouterLink
            v-for="link in navLinks"
            :key="link.path"
            :to="link.path"
            class="group relative rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200"
            :class="[
              isActive(link.path)
                ? 'text-[var(--color-primary-100)]'
                : 'text-[var(--color-text-200)] hover:text-[var(--color-text-100)]',
            ]"
          >
            {{ link.label }}
            <!-- 下划线动画 -->
            <span
              class="absolute right-3 bottom-1 left-3 h-0.5 rounded-full transition-all duration-300"
              :class="[
                isActive(link.path)
                  ? 'scale-x-100 bg-[var(--color-primary-100)]'
                  : 'scale-x-0 bg-[var(--color-primary-100)] group-hover:scale-x-100',
              ]"
            />
          </RouterLink>
        </div>

        <!-- 分隔线 - 桌面端显示 -->
        <div
          class="mx-2 hidden h-6 w-px bg-[var(--color-text-200)]/20 md:block"
        />

        <!-- 用户区域 - 桌面端显示 -->
        <div class="hidden items-center md:flex">
          <!-- 已登录状态 -->
          <button
            v-if="isLoggedIn"
            @click="goToProfile"
            class="flex items-center gap-2 rounded-lg px-3 py-1.5 transition-all duration-200 hover:bg-black/5 dark:hover:bg-white/10"
          >
            <div
              class="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[var(--color-primary-100)] to-[var(--color-primary-300)] text-sm font-medium text-white"
            >
              {{ user.avatar ? '' : user.nickname.charAt(0) }}
            </div>
            <span
              class="hidden text-sm font-medium text-[var(--color-text-100)] sm:inline"
            >
              {{ t('nav.my') }}
            </span>
          </button>

          <!-- 未登录状态 -->
          <button
            v-else
            @click="goToLogin"
            class="flex items-center gap-1.5 rounded-lg bg-[var(--color-primary-100)] px-4 py-2 text-sm font-medium text-white transition-all duration-200 hover:bg-[var(--color-primary-200)] hover:shadow-[var(--color-primary-100)]/30 hover:shadow-lg"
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
                d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
              />
            </svg>
            <span>{{ t('nav.login') }}</span>
          </button>
        </div>

        <!-- 移动端：去登录按钮（未登录时显示在外面） -->
        <button
          v-if="!isLoggedIn"
          @click="goToLogin"
          class="flex items-center gap-1.5 rounded-lg bg-[var(--color-primary-100)] px-4 py-2 text-sm font-medium text-white transition-all duration-200 hover:bg-[var(--color-primary-200)] hover:shadow-[var(--color-primary-100)]/30 hover:shadow-lg md:hidden"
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
              d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
            />
          </svg>
          <span>{{ t('nav.login') }}</span>
        </button>

        <!-- 移动端：用户头像（已登录时显示在外面） -->
        <button
          v-else
          @click="goToProfile"
          class="flex items-center gap-2 rounded-lg px-2 py-1.5 transition-all duration-200 hover:bg-black/5 md:hidden dark:hover:bg-white/10"
        >
          <div
            class="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[var(--color-primary-100)] to-[var(--color-primary-300)] text-sm font-medium text-white"
          >
            {{ user.avatar ? '' : user.nickname.charAt(0) }}
          </div>
        </button>

        <!-- 移动端菜单按钮 -->
        <div class="relative md:hidden">
          <button
            @click="showMobileMenu = !showMobileMenu"
            class="rounded-lg p-2 transition-all duration-200 hover:bg-black/5 dark:hover:bg-white/10"
            :class="'text-[var(--color-text-100)]'"
          >
            <i class="iconfont OK-caidan text-xl"></i>
          </button>

          <!-- 移动端下拉菜单 -->
          <Transition
            enter-active-class="transition-all duration-200 ease-out"
            enter-from-class="opacity-0 scale-95 -translate-y-2"
            enter-to-class="opacity-100 scale-100 translate-y-0"
            leave-active-class="transition-all duration-150 ease-in"
            leave-from-class="opacity-100 scale-100 translate-y-0"
            leave-to-class="opacity-0 scale-95 -translate-y-2"
          >
            <div
              v-if="showMobileMenu"
              class="mobile-dropdown absolute top-full right-0 mt-2 w-48 overflow-hidden rounded-xl border shadow-2xl backdrop-blur-xl"
            >
              <!-- 导航链接 -->
              <div class="py-2">
                <button
                  v-for="link in navLinks"
                  :key="link.path"
                  @click="navigateTo(link.path)"
                  class="mobile-menu-item flex w-full items-center gap-3 px-4 py-2.5 text-sm transition-all duration-200"
                  :class="[
                    isActive(link.path)
                      ? 'mobile-menu-item-active font-medium text-[var(--color-primary-100)]'
                      : 'text-[var(--color-text-100)]',
                  ]"
                >
                  <span>{{ link.label }}</span>
                </button>
              </div>

              <!-- 分隔线 -->
              <div class="mobile-divider mx-4 h-px" />

              <!-- 用户区域 -->
              <div class="py-2">
                <!-- 已登录状态 -->
                <button
                  v-if="isLoggedIn"
                  @click="goToProfile"
                  class="mobile-menu-item flex w-full items-center gap-3 px-4 py-2.5 text-sm text-[var(--color-text-100)] transition-all duration-200"
                >
                  <div
                    class="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[var(--color-primary-100)] to-[var(--color-primary-300)] text-xs font-medium text-white"
                  >
                    {{ user.avatar ? '' : user.nickname.charAt(0) }}
                  </div>
                  <span>{{ t('nav.my') }}</span>
                </button>

                <!-- 未登录状态 -->
                <button
                  v-else
                  @click="goToLogin"
                  class="mobile-menu-item flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-[var(--color-primary-100)] transition-all duration-200"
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
                      d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                    />
                  </svg>
                  <span>{{ t('nav.login') }}</span>
                </button>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </nav>
  </header>

  <!-- 占位元素，防止内容被固定导航栏遮挡 -->
  <div class="h-16" />
</template>

<style scoped>
/* 云母效果增强 */
header {
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.7) 0%,
    rgba(255, 255, 255, 0.5) 50%,
    rgba(255, 255, 255, 0.3) 100%
  );
}

.dark header {
  background: linear-gradient(
    135deg,
    rgba(0, 0, 0, 0.6) 0%,
    rgba(0, 0, 0, 0.4) 50%,
    rgba(0, 0, 0, 0.2) 100%
  );
}

/* 确保下拉菜单在点击外部时关闭 */
header {
  isolation: isolate;
}

/* 语言下拉菜单样式 - 浅色模式 */
.lang-dropdown {
  background: rgba(255, 255, 255, 0.95);
  border-color: rgba(200, 200, 200, 0.5);
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.12),
    0 2px 8px rgba(0, 0, 0, 0.08);
}

/* 语言下拉菜单样式 - 深色模式 */
.dark .lang-dropdown {
  background: rgba(30, 30, 35, 0.95);
  border-color: rgba(255, 255, 255, 0.15);
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.4),
    0 2px 8px rgba(0, 0, 0, 0.2);
}

/* 下拉选项样式 - 浅色模式 */
.lang-option {
  color: #374151;
  background: transparent;
}

.lang-option:hover {
  background: rgba(59, 130, 246, 0.12);
  color: #2563eb;
  transform: translateX(2px);
}

.lang-option-active {
  color: #2563eb;
  background: rgba(59, 130, 246, 0.08);
}

/* 下拉选项样式 - 深色模式 */
.dark .lang-option {
  color: #e5e7eb;
}

.dark .lang-option:hover {
  background: rgba(96, 165, 250, 0.2);
  color: #60a5fa;
  transform: translateX(2px);
}

.dark .lang-option-active {
  color: #60a5fa;
  background: rgba(96, 165, 250, 0.12);
}

/* 下拉选项hover时的微动效果 */
.lang-option {
  position: relative;
  overflow: hidden;
}

.lang-option::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: linear-gradient(
    to bottom,
    var(--color-primary-100),
    var(--color-primary-300)
  );
  transform: scaleY(0);
  transition: transform 0.2s ease;
  border-radius: 0 2px 2px 0;
}

.lang-option:hover::before {
  transform: scaleY(1);
}

.lang-option-active::before {
  transform: scaleY(1);
}

/* 移动端下拉菜单样式 - 浅色模式 */
.mobile-dropdown {
  background: rgba(255, 255, 255, 0.95);
  border-color: rgba(200, 200, 200, 0.5);
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.12),
    0 2px 8px rgba(0, 0, 0, 0.08);
}

/* 移动端下拉菜单样式 - 深色模式 */
.dark .mobile-dropdown {
  background: rgba(30, 30, 35, 0.95);
  border-color: rgba(255, 255, 255, 0.15);
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.4),
    0 2px 8px rgba(0, 0, 0, 0.2);
}

/* 移动端菜单项样式 - 浅色模式 */
.mobile-menu-item {
  background: transparent;
}

.mobile-menu-item:hover {
  background: rgba(59, 130, 246, 0.12);
  transform: translateX(2px);
}

.mobile-menu-item-active {
  background: rgba(59, 130, 246, 0.08);
}

/* 移动端菜单项样式 - 深色模式 */
.dark .mobile-menu-item:hover {
  background: rgba(96, 165, 250, 0.2);
}

.dark .mobile-menu-item-active {
  background: rgba(96, 165, 250, 0.12);
}

/* 移动端分隔线 - 浅色模式 */
.mobile-divider {
  background: rgba(0, 0, 0, 0.1);
}

/* 移动端分隔线 - 深色模式 */
.dark .mobile-divider {
  background: rgba(255, 255, 255, 0.1);
}

/* 移动端菜单项hover时的微动效果 */
.mobile-menu-item {
  position: relative;
  overflow: hidden;
}

.mobile-menu-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: linear-gradient(
    to bottom,
    var(--color-primary-100),
    var(--color-primary-300)
  );
  transform: scaleY(0);
  transition: transform 0.2s ease;
  border-radius: 0 2px 2px 0;
}

.mobile-menu-item:hover::before {
  transform: scaleY(1);
}

.mobile-menu-item-active::before {
  transform: scaleY(1);
}
</style>
