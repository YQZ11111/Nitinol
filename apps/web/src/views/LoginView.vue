<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import BrandMark from '@/components/BrandMark.vue'
import { toast } from '@/ui/toast'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const mode = ref<'login' | 'register'>('login')
const error = ref('')
const loading = ref(false)
const form = ref({ name: '', phone: '', password: '', gender: '', birthYear: '' })

const isLogin = computed(() => mode.value === 'login')
const redirect = computed(() => String(route.query.redirect || '/profile'))

function switchMode(m: 'login' | 'register') {
  mode.value = m
  error.value = ''
}

async function submit() {
  error.value = ''
  loading.value = true
  try {
    if (isLogin.value) {
      await auth.login(form.value.phone, form.value.password)
    } else {
      await auth.register({
        name: form.value.name,
        phone: form.value.phone,
        password: form.value.password,
        gender: form.value.gender || undefined,
        birthYear: form.value.birthYear || undefined
      })
    }
    toast.ok(isLogin.value ? '欢迎回来' : '注册成功')
    router.push(redirect.value)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '操作失败'
  } finally {
    loading.value = false
  }
}

function quickDemo() {
  form.value.phone = '13800138000'
  form.value.password = 'demo1234'
  mode.value = 'login'
  void submit()
}

onMounted(() => {
  if (route.query.mode === 'register') mode.value = 'register'
  if (auth.isLoggedIn) router.replace(redirect.value)
})
</script>

<template>
  <div class="mx-auto flex min-h-[70vh] max-w-5xl items-center">
    <div class="grid w-full items-center gap-10 lg:grid-cols-2">
      <!-- 品牌区 -->
      <div class="hidden lg:block">
        <BrandMark class="h-14 w-14" />
        <h2 class="mt-4 text-3xl font-bold leading-snug">
          一份病历跟着你走，<br />去任何接入医院都能用。
        </h2>
        <p class="mt-4 max-w-md text-sm leading-relaxed text-ink-400">
          登录后，病历本、家庭成员、健康趋势都跟着你走；涅缇诺也记得你的就诊人，预约时一键切换。
        </p>
        <ul class="mt-6 space-y-2.5 text-sm text-ink-500 dark:text-ink-300">
          <li class="flex items-center gap-2">📒 AI 摘要、手动记录、医院导入，一个地方归档</li>
          <li class="flex items-center gap-2">👨‍👩‍👧 帮爸妈、帮孩子挂号，就诊人一键切换</li>
          <li class="flex items-center gap-2">📈 体重、血压、心率，趋势图看得清清楚楚</li>
        </ul>
      </div>

      <!-- 表单 -->
      <div class="card mx-auto w-full max-w-md">
        <div class="p-8">
          <div class="text-center">
            <span class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-brand-400 text-white shadow-[var(--shadow-soft)] lg:hidden">
              <BrandMark class="h-10 w-10" />
            </span>
            <h1 class="mt-3 text-xl font-bold">{{ isLogin ? '欢迎回来' : '创建你的账号' }}</h1>
            <p class="mt-1 text-sm text-ink-400">
              {{ isLogin ? '登录后即可使用统一病历本与快速挂号' : '一份病历跟着你走，去任何接入医院都能用' }}
            </p>
          </div>

          <div class="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-ink-100/70 p-1 dark:bg-white/8">
            <button
              class="rounded-lg py-2 text-sm font-semibold transition-all"
              :class="isLogin ? 'bg-card shadow-sm text-brand-700 dark:text-brand-200' : 'text-ink-400'"
              @click="switchMode('login')"
            >
              登录
            </button>
            <button
              class="rounded-lg py-2 text-sm font-semibold transition-all"
              :class="!isLogin ? 'bg-card shadow-sm text-brand-700 dark:text-brand-200' : 'text-ink-400'"
              @click="switchMode('register')"
            >
              注册
            </button>
          </div>

          <form class="mt-5 space-y-3" @submit.prevent="submit">
            <label v-if="!isLogin" class="block">
              <span class="mb-1 block text-xs font-medium text-ink-400">姓名</span>
              <input v-model="form.name" type="text" placeholder="怎么称呼你？" class="input" />
            </label>
            <label class="block">
              <span class="mb-1 block text-xs font-medium text-ink-400">手机号</span>
              <input v-model="form.phone" type="tel" placeholder="11 位手机号" maxlength="11" class="input num" />
            </label>
            <label class="block">
              <span class="mb-1 block text-xs font-medium text-ink-400">密码</span>
              <input v-model="form.password" type="password" :placeholder="isLogin ? '至少 8 位' : '至少 8 位'" class="input" />
            </label>
            <div v-if="!isLogin" class="grid grid-cols-2 gap-3">
              <label class="block">
                <span class="mb-1 block text-xs font-medium text-ink-400">性别</span>
                <select v-model="form.gender" class="input">
                  <option value="">保密</option>
                  <option>男</option>
                  <option>女</option>
                </select>
              </label>
              <label class="block">
                <span class="mb-1 block text-xs font-medium text-ink-400">出生年份</span>
                <input v-model="form.birthYear" type="text" placeholder="如 1995" maxlength="4" class="input num" />
              </label>
            </div>

            <p v-if="error" class="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger dark:bg-danger/15 dark:text-red-300">{{ error }}</p>

            <button type="submit" class="btn btn-primary w-full !py-2.5" :disabled="loading">
              {{ loading ? '请稍候…' : isLogin ? '登录' : '注册并登录' }}
            </button>
          </form>

          <div class="my-4 flex items-center gap-3 text-xs text-ink-300">
            <span class="h-px flex-1 bg-ink-100 dark:bg-white/10" />演示项目<span class="h-px flex-1 bg-ink-100 dark:bg-white/10" />
          </div>
          <button class="btn btn-secondary w-full !py-2.5" @click="quickDemo">⚡ 一键体验（演示账号）</button>
          <p class="mt-3 text-center text-xs leading-relaxed text-ink-300">
            演示账号：13800138000 / demo1234<br />演示环境不会向任何第三方发送真实数据
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
