<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from '@/composables/useI18n'

const router = useRouter()
const { t, isZh } = useI18n()

// 当前模式：'login' | 'register'
const mode = ref<'login' | 'register'>('login')

// 登录/注册方式：'phone' | 'email' | 'wechat' | 'qq' | 'password'
const loginMethod = ref<'phone' | 'email' | 'wechat' | 'qq' | 'password'>(
  'phone',
)

// 注册步骤：1-验证身份, 2-设置信息
const registerStep = ref(1)

// 表单数据
const phone = ref('')
const email = ref('')
const verificationCode = ref('')
const password = ref('')

// 注册表单数据
const nickname = ref('')
const confirmPassword = ref('')
const registerPassword = ref('')

// 是否显示密码
const showPassword = ref(false)
const showRegisterPassword = ref(false)
const showConfirmPassword = ref(false)

// 验证码倒计时
const countdown = ref(0)
const isSendingCode = computed(() => countdown.value > 0)

// 密码验证错误信息
const passwordError = ref('')
const confirmPasswordError = ref('')

// 发送验证码
const sendVerificationCode = () => {
  if (isSendingCode.value) return

  // 模拟发送验证码
  console.log(
    '发送验证码到:',
    loginMethod.value === 'phone' ? phone.value : email.value,
  )
  countdown.value = 60
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

// 验证密码格式（6-18位字母或数字）
const validatePassword = (pwd: string): boolean => {
  const regex = /^[a-zA-Z0-9]{6,18}$/
  return regex.test(pwd)
}

// 验证注册表单
const validateRegisterForm = (): boolean => {
  passwordError.value = ''
  confirmPasswordError.value = ''

  if (!nickname.value.trim()) {
    passwordError.value = t('login.nicknameRequired')
    return false
  }

  if (!validatePassword(registerPassword.value)) {
    passwordError.value = t('login.passwordFormatError')
    return false
  }

  if (registerPassword.value !== confirmPassword.value) {
    confirmPasswordError.value = t('login.passwordNotMatch')
    return false
  }

  return true
}

// 登录
const handleLogin = () => {
  console.log('登录中...')
  // 模拟登录成功 - 设置登录状态到localStorage
  localStorage.setItem('isLoggedIn', 'true')
  localStorage.setItem(
    'userData',
    JSON.stringify({
      phone: phone.value,
      nickname: '涅缇诺用户',
    }),
  )
  setTimeout(() => {
    router.push('/')
  }, 1000)
}

// 注册 - 第一步：验证身份
const handleRegisterVerify = () => {
  console.log('验证身份...')
  // 模拟验证成功，进入第二步
  registerStep.value = 2
}

// 注册 - 第二步：设置信息
const handleRegisterSubmit = () => {
  if (!validateRegisterForm()) return

  console.log('注册中...', { nickname: nickname.value })
  // 模拟注册成功
  setTimeout(() => {
    // 重置并跳转到登录
    resetRegister()
    mode.value = 'login'
    loginMethod.value = 'phone'
  }, 1000)
}

// 重置注册状态
const resetRegister = () => {
  registerStep.value = 1
  nickname.value = ''
  registerPassword.value = ''
  confirmPassword.value = ''
  passwordError.value = ''
  confirmPasswordError.value = ''
  phone.value = ''
  email.value = ''
  verificationCode.value = ''
}

// 切换到注册模式
const switchToRegister = () => {
  mode.value = 'register'
  registerStep.value = 1
  loginMethod.value = 'phone'
  // 清空之前的输入
  phone.value = ''
  email.value = ''
  verificationCode.value = ''
}

// 切换到登录模式
const switchToLogin = () => {
  mode.value = 'login'
  resetRegister()
  loginMethod.value = 'phone'
}

// 切换到密码登录
const switchToPassword = () => {
  loginMethod.value = 'password'
}

// 返回验证码登录
const switchToVerification = () => {
  loginMethod.value = 'phone'
}

// 微信登录/注册
const wechatLogin = () => {
  loginMethod.value = 'wechat'
  console.log(mode.value === 'register' ? '微信注册' : '微信登录')
}

// QQ登录/注册
const qqLogin = () => {
  loginMethod.value = 'qq'
  console.log(mode.value === 'register' ? 'QQ注册' : 'QQ登录')
}

// 返回首页
const goHome = () => {
  router.push('/')
}
</script>

<template>
  <div
    class="fixed inset-0 top-[64px] flex items-center justify-center overflow-hidden px-4 sm:px-6 lg:px-8"
  >
    <!-- 登录卡片 -->
    <div class="w-full max-w-xs origin-center">
      <!-- 云母卡片 -->
      <div class="mica-card rounded-2xl p-6 sm:p-8">
        <!-- 返回按钮 -->
        <button
          @click="goHome"
          class="absolute top-3 left-3 rounded-full p-1.5 text-[var(--color-text-200)] transition-all duration-200 hover:bg-black/5 dark:hover:bg-white/10"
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
        </button>

        <!-- Logo -->
        <div class="mb-3 text-center">
          <h1
            class="mb-1.5 text-2xl font-bold text-[var(--color-primary-100)]"
            :class="isZh ? 'font-chinese' : 'font-heading-en'"
          >
            {{ isZh ? t('app.name') : t('app.nameEn') }}
          </h1>
          <p class="font-chinese text-xs text-[var(--color-text-200)]">
            {{
              mode === 'register'
                ? t('register.subtitle')
                : t('login.title') + '，' + t('login.subtitle')
            }}
          </p>
        </div>

        <!-- 注册步骤指示器 -->
        <div
          v-if="mode === 'register'"
          class="mb-4 flex items-center justify-center gap-2"
        >
          <div class="flex items-center">
            <div
              class="flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium"
              :class="
                registerStep >= 1
                  ? 'bg-[var(--color-primary-100)] text-white'
                  : 'bg-black/10 text-[var(--color-text-200)] dark:bg-white/10'
              "
            >
              1
            </div>
            <span
              class="ml-1 text-xs"
              :class="
                registerStep >= 1
                  ? 'text-[var(--color-primary-100)]'
                  : 'text-[var(--color-text-200)]'
              "
            >
              {{ t('register.step1') }}
            </span>
          </div>
          <div class="w-6 border-t border-[var(--color-text-200)]/30"></div>
          <div class="flex items-center">
            <div
              class="flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium"
              :class="
                registerStep >= 2
                  ? 'bg-[var(--color-primary-100)] text-white'
                  : 'bg-black/10 text-[var(--color-text-200)] dark:bg-white/10'
              "
            >
              2
            </div>
            <span
              class="ml-1 text-xs"
              :class="
                registerStep >= 2
                  ? 'text-[var(--color-primary-100)]'
                  : 'text-[var(--color-text-200)]'
              "
            >
              {{ t('register.step2') }}
            </span>
          </div>
        </div>

        <!-- 登录/注册方式切换 -->
        <div
          v-if="mode === 'login' || registerStep === 1"
          class="mb-3 flex justify-center gap-1.5 rounded-lg"
        >
          <button
            @click="loginMethod = 'phone'"
            class="rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-200 hover:bg-white/60 hover:text-[var(--color-primary-100)] dark:hover:bg-white/10"
            :class="
              loginMethod === 'phone'
                ? 'bg-[var(--color-primary-100)] text-white shadow-md'
                : 'text-[var(--color-text-200)]'
            "
          >
            {{
              mode === 'register'
                ? t('register.phoneRegister')
                : t('login.phoneLogin')
            }}
          </button>
          <button
            @click="loginMethod = 'email'"
            class="rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-200 hover:bg-white/60 hover:text-[var(--color-primary-100)] dark:hover:bg-white/10"
            :class="
              loginMethod === 'email'
                ? 'bg-[var(--color-primary-100)] text-white shadow-md'
                : 'text-[var(--color-text-200)]'
            "
          >
            {{
              mode === 'register'
                ? t('register.emailRegister')
                : t('login.emailLogin')
            }}
          </button>
        </div>

        <!-- 注册第二步：设置昵称和密码 -->
        <form
          v-if="mode === 'register' && registerStep === 2"
          @submit.prevent="handleRegisterSubmit"
          class="space-y-3"
        >
          <!-- 昵称输入 -->
          <div class="space-y-1.5">
            <label
              class="block text-xs font-medium text-[var(--color-text-100)]"
            >
              {{ t('register.nickname') }}
            </label>
            <input
              v-model="nickname"
              type="text"
              :placeholder="t('register.nicknamePlaceholder')"
              class="w-full rounded-lg border border-white/20 px-3 py-2 text-sm text-[var(--color-text-100)] placeholder-[var(--color-text-200)]/50 transition-all duration-200 focus:border-[var(--color-primary-100)] focus:ring-1 focus:ring-[var(--color-primary-100)]/50 focus:outline-none dark:border-white/10"
              style="
                background-color: color-mix(
                  in oklab,
                  var(--color-black) 3%,
                  transparent
                );
              "
            />
          </div>

          <!-- 密码输入 -->
          <div class="space-y-1.5">
            <label
              class="block text-xs font-medium text-[var(--color-text-100)]"
            >
              {{ t('register.password') }}
            </label>
            <div class="relative">
              <input
                v-model="registerPassword"
                :type="showRegisterPassword ? 'text' : 'password'"
                :placeholder="t('register.passwordPlaceholder')"
                class="w-full rounded-lg border border-white/20 px-3 py-2 pr-10 text-sm text-[var(--color-text-100)] placeholder-[var(--color-text-200)]/50 transition-all duration-200 focus:border-[var(--color-primary-100)] focus:ring-1 focus:ring-[var(--color-primary-100)]/50 focus:outline-none dark:border-white/10"
                style="
                  background-color: color-mix(
                    in oklab,
                    var(--color-black) 3%,
                    transparent
                  );
                "
              />
              <button
                type="button"
                @click="showRegisterPassword = !showRegisterPassword"
                class="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--color-text-200)] transition-colors hover:text-[var(--color-text-100)]"
              >
                <svg
                  v-if="showRegisterPassword"
                  class="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
                <svg
                  v-else
                  class="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                  />
                </svg>
              </button>
            </div>
            <p
              v-if="passwordError"
              class="text-xs text-[var(--color-primary-100)]"
            >
              {{ passwordError }}
            </p>
          </div>

          <!-- 确认密码输入 -->
          <div class="space-y-1.5">
            <label
              class="block text-xs font-medium text-[var(--color-text-100)]"
            >
              {{ t('register.confirmPassword') }}
            </label>
            <div class="relative">
              <input
                v-model="confirmPassword"
                :type="showConfirmPassword ? 'text' : 'password'"
                :placeholder="t('register.confirmPasswordPlaceholder')"
                class="w-full rounded-lg border border-white/20 px-3 py-2 pr-10 text-sm text-[var(--color-text-100)] placeholder-[var(--color-text-200)]/50 transition-all duration-200 focus:border-[var(--color-primary-100)] focus:ring-1 focus:ring-[var(--color-primary-100)]/50 focus:outline-none dark:border-white/10"
                style="
                  background-color: color-mix(
                    in oklab,
                    var(--color-black) 3%,
                    transparent
                  );
                "
              />
              <button
                type="button"
                @click="showConfirmPassword = !showConfirmPassword"
                class="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--color-text-200)] transition-colors hover:text-[var(--color-text-100)]"
              >
                <svg
                  v-if="showConfirmPassword"
                  class="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
                <svg
                  v-else
                  class="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                  />
                </svg>
              </button>
            </div>
            <p
              v-if="confirmPasswordError"
              class="text-xs text-[var(--color-primary-100)]"
            >
              {{ confirmPasswordError }}
            </p>
          </div>

          <!-- 密码规则提示 -->
          <p class="text-xs text-[var(--color-text-200)]">
            {{ t('register.passwordRule') }}
          </p>

          <!-- 注册按钮 -->
          <button
            type="submit"
            class="w-full transform rounded-lg bg-[var(--color-primary-100)] py-2.5 text-sm font-semibold text-white shadow-[var(--color-primary-100)]/30 shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-primary-200)] hover:shadow-[var(--color-primary-100)]/40 hover:shadow-lg"
          >
            {{ t('register.submit') }}
          </button>

          <!-- 返回上一步 -->
          <button
            type="button"
            @click="registerStep = 1"
            class="w-full text-xs text-[var(--color-text-200)] transition-colors hover:text-[var(--color-primary-100)]"
          >
            {{ t('register.back') }}
          </button>
        </form>

        <!-- 注册第一步/登录表单 - 在非第三方登录时显示 -->
        <form
          v-else-if="loginMethod !== 'wechat' && loginMethod !== 'qq'"
          @submit.prevent="
            mode === 'register' ? handleRegisterVerify() : handleLogin()
          "
          class="space-y-4"
        >
          <!-- 手机号输入 -->
          <div v-if="loginMethod === 'phone'" class="space-y-1.5">
            <label
              class="block text-xs font-medium text-[var(--color-text-100)]"
            >
              {{
                mode === 'register'
                  ? t('register.phoneRegister')
                  : t('login.phoneLogin')
              }}
            </label>
            <div class="relative">
              <span
                class="absolute top-1/2 left-3 -translate-y-1/2 text-xs text-[var(--color-text-200)]"
                >+86</span
              >
              <input
                v-model="phone"
                type="tel"
                :placeholder="t('login.phonePlaceholder')"
                class="w-full rounded-lg border border-white/20 py-2 pr-3 pl-9 text-sm text-[var(--color-text-100)] placeholder-[var(--color-text-200)]/50 transition-all duration-200 focus:border-[var(--color-primary-100)] focus:ring-1 focus:ring-[var(--color-primary-100)]/50 focus:outline-none dark:border-white/10"
                style="
                  background-color: color-mix(
                    in oklab,
                    var(--color-black) 3%,
                    transparent
                  );
                "
              />
            </div>
          </div>

          <!-- 邮箱输入 -->
          <div v-if="loginMethod === 'email'" class="space-y-1.5">
            <label
              class="block text-xs font-medium text-[var(--color-text-100)]"
            >
              {{
                mode === 'register'
                  ? t('register.emailRegister')
                  : t('login.emailLogin')
              }}
            </label>
            <input
              v-model="email"
              type="email"
              :placeholder="t('login.emailPlaceholder')"
              class="w-full rounded-lg border border-white/20 px-3 py-2 text-sm text-[var(--color-text-100)] placeholder-[var(--color-text-200)]/50 transition-all duration-200 focus:border-[var(--color-primary-100)] focus:ring-1 focus:ring-[var(--color-primary-100)]/50 focus:outline-none dark:border-white/10"
              style="
                background-color: color-mix(
                  in oklab,
                  var(--color-black) 3%,
                  transparent
                );
              "
            />
          </div>

          <!-- 验证码输入 -->
          <div
            v-if="loginMethod === 'phone' || loginMethod === 'email'"
            class="space-y-1.5"
          >
            <label
              class="block text-xs font-medium text-[var(--color-text-100)]"
            >
              {{ t('login.codePlaceholder') }}
            </label>
            <div class="flex gap-2">
              <input
                v-model="verificationCode"
                type="text"
                :placeholder="t('login.codePlaceholder')"
                maxlength="6"
                class="flex-1 rounded-lg border border-white/20 px-3 py-2 text-sm text-[var(--color-text-100)] placeholder-[var(--color-text-200)]/50 transition-all duration-200 focus:border-[var(--color-primary-100)] focus:ring-1 focus:ring-[var(--color-primary-100)]/50 focus:outline-none dark:border-white/10"
                style="
                  background-color: color-mix(
                    in oklab,
                    var(--color-black) 3%,
                    transparent
                  );
                "
              />
              <button
                type="button"
                @click="sendVerificationCode"
                :disabled="isSendingCode"
                class="rounded-lg bg-[var(--color-primary-100)]/10 px-3 py-2 text-xs font-medium whitespace-nowrap text-[var(--color-primary-100)] transition-all duration-200 hover:bg-[var(--color-primary-100)]/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {{
                  isSendingCode
                    ? t('login.resendCode', { seconds: countdown })
                    : t('login.sendCode')
                }}
              </button>
            </div>
          </div>

          <!-- 密码登录（备用选项） -->
          <div v-if="loginMethod === 'password'" class="space-y-4">
            <div class="space-y-1.5">
              <label
                class="block text-xs font-medium text-[var(--color-text-100)]"
              >
                {{ t('login.phoneLogin') }} / {{ t('login.emailLogin') }}
              </label>
              <input
                v-model="phone"
                type="text"
                :placeholder="
                  t('login.phonePlaceholder') +
                  ' / ' +
                  t('login.emailPlaceholder')
                "
                class="w-full rounded-lg border border-white/20 px-3 py-2 text-sm text-[var(--color-text-100)] placeholder-[var(--color-text-200)]/50 transition-all duration-200 focus:border-[var(--color-primary-100)] focus:ring-1 focus:ring-[var(--color-primary-100)]/50 focus:outline-none dark:border-white/10"
                style="
                  background-color: color-mix(
                    in oklab,
                    var(--color-black) 3%,
                    transparent
                  );
                "
              />
            </div>
            <div class="space-y-1.5">
              <label
                class="block text-xs font-medium text-[var(--color-text-100)]"
              >
                {{ t('login.passwordPlaceholder') }}
              </label>
              <div class="relative">
                <input
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  :placeholder="t('login.passwordPlaceholder')"
                  class="w-full rounded-lg border border-white/20 px-3 py-2 pr-10 text-sm text-[var(--color-text-100)] placeholder-[var(--color-text-200)]/50 transition-all duration-200 focus:border-[var(--color-primary-100)] focus:ring-1 focus:ring-[var(--color-primary-100)]/50 focus:outline-none dark:border-white/10"
                  style="
                    background-color: color-mix(
                      in oklab,
                      var(--color-black) 3%,
                      transparent
                    );
                  "
                />
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--color-text-200)] transition-colors hover:text-[var(--color-text-100)]"
                >
                  <svg
                    v-if="showPassword"
                    class="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                  <svg
                    v-else
                    class="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- 登录/注册验证按钮 -->
          <button
            type="submit"
            class="w-full transform rounded-lg bg-[var(--color-primary-100)] py-2.5 text-sm font-semibold text-white shadow-[var(--color-primary-100)]/30 shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-primary-200)] hover:shadow-[var(--color-primary-100)]/40 hover:shadow-lg"
          >
            {{
              mode === 'register'
                ? t('register.verify')
                : loginMethod === 'password'
                  ? t('login.passwordLogin')
                  : t('login.codeLogin')
            }}
          </button>
        </form>

        <!-- 其他登录/注册方式 - 在非第三方登录时显示 -->
        <div
          v-if="
            (mode === 'login' || (mode === 'register' && registerStep === 1)) &&
            loginMethod !== 'wechat' &&
            loginMethod !== 'qq'
          "
          class="mt-6"
        >
          <div class="relative">
            <div class="absolute inset-0 flex items-center">
              <div
                class="w-full border-t border-[var(--color-text-200)]/20"
              ></div>
            </div>
            <div class="relative flex justify-center text-xs">
              <span class="bg-transparent px-3 text-[var(--color-text-200)]">{{
                mode === 'register' ? t('register.orRegister') : t('login.or')
              }}</span>
            </div>
          </div>

          <div class="mt-4 flex justify-center gap-3">
            <!-- 微信 -->
            <button
              @click="wechatLogin"
              class="flex h-9 w-9 items-center justify-center rounded-full bg-[#09BB07]/10 text-[#09BB07] transition-all duration-200 hover:scale-110 hover:bg-[#09BB07]/20"
              :title="
                mode === 'register'
                  ? t('register.wechatRegister')
                  : t('login.wechatLogin')
              "
            >
              <svg
                class="h-5 w-5"
                viewBox="0 0 1024 1024"
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                p-id="11368"
              >
                <path
                  d="M683.058 364.695c11 0 22 1.016 32.943 1.976C686.564 230.064 538.896 128 370.681 128c-188.104 0.66-342.237 127.793-342.237 289.226 0 93.068 51.379 169.827 136.725 229.256L130.72 748.43l119.796-59.368c42.918 8.395 77.37 16.79 119.742 16.79 11 0 21.46-0.48 31.914-1.442a259.168 259.168 0 0 1-10.455-71.358c0.485-148.002 128.744-268.297 291.403-268.297l-0.06-0.06z m-184.113-91.992c25.99 0 42.913 16.79 42.913 42.575 0 25.188-16.923 42.579-42.913 42.579-25.45 0-51.38-16.85-51.38-42.58 0-25.784 25.93-42.574 51.38-42.574z m-239.544 85.154c-25.384 0-51.374-16.85-51.374-42.58 0-25.784 25.99-42.574 51.374-42.574 25.45 0 42.918 16.79 42.918 42.575 0 25.188-16.924 42.579-42.918 42.579z m736.155 271.655c0-135.647-136.725-246.527-290.983-246.527-162.655 0-290.918 110.88-290.918 246.527 0 136.128 128.263 246.587 290.918 246.587 33.972 0 68.423-8.395 102.818-16.85l93.809 50.973-25.93-84.677c68.907-51.93 120.286-119.815 120.286-196.033z m-385.275-42.58c-16.923 0-34.452-16.79-34.452-34.179 0-16.79 17.529-34.18 34.452-34.18 25.99 0 42.918 16.85 42.918 34.18 0 17.39-16.928 34.18-42.918 34.18z m188.165 0c-16.984 0-33.972-16.79-33.972-34.179 0-16.79 16.927-34.18 33.972-34.18 25.93 0 42.913 16.85 42.913 34.18 0 17.39-16.983 34.18-42.913 34.18z"
                  fill="#09BB07"
                  p-id="11369"
                ></path>
              </svg>
            </button>

            <!-- QQ -->
            <button
              @click="qqLogin"
              class="flex h-9 w-9 items-center justify-center rounded-full bg-[#FAAD08]/10 text-[#FAAD08] transition-all duration-200 hover:scale-110 hover:bg-[#FAAD08]/20"
              :title="
                mode === 'register'
                  ? t('register.qqRegister')
                  : t('login.qqLogin')
              "
            >
              <svg
                class="h-5 w-5"
                viewBox="0 0 1024 1024"
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                p-id="26013"
              >
                <path
                  d="M511.09761 957.257c-80.159 0-153.737-25.019-201.11-62.386-24.057 6.702-54.831 17.489-74.252 30.864-16.617 11.439-14.546 23.106-11.55 27.816 13.15 20.689 225.583 13.211 286.912 6.767v-3.061z"
                  fill="#FAAD08"
                  p-id="26014"
                ></path>
                <path
                  d="M496.65061 957.257c80.157 0 153.737-25.019 201.11-62.386 24.057 6.702 54.83 17.489 74.253 30.864 16.616 11.439 14.543 23.106 11.55 27.816-13.15 20.689-225.584 13.211-286.914 6.767v-3.061z"
                  fill="#FAAD08"
                  p-id="26015"
                ></path>
                <path
                  d="M497.12861 474.524c131.934-0.876 237.669-25.783 273.497-35.34 8.541-2.28 13.11-6.364 13.11-6.364 0.03-1.172 0.542-20.952 0.542-31.155C784.27761 229.833 701.12561 57.173 496.64061 57.162 292.15661 57.173 209.00061 229.832 209.00061 401.665c0 10.203 0.516 29.983 0.547 31.155 0 0 3.717 3.821 10.529 5.67 33.078 8.98 140.803 35.139 276.08 36.034h0.972z"
                  fill="#000000"
                  p-id="26016"
                ></path>
                <path
                  d="M860.28261 619.782c-8.12-26.086-19.204-56.506-30.427-85.72 0 0-6.456-0.795-9.718 0.148-100.71 29.205-222.773 47.818-315.792 46.695h-0.962C410.88561 582.017 289.65061 563.617 189.27961 534.698 185.44461 533.595 177.87261 534.063 177.87261 534.063 166.64961 563.276 155.56661 593.696 147.44761 619.782 108.72961 744.168 121.27261 795.644 130.82461 796.798c20.496 2.474 79.78-93.637 79.78-93.637 0 97.66 88.324 247.617 290.576 248.996a718.01 718.01 0 0 1 5.367 0C708.80161 950.778 797.12261 800.822 797.12261 703.162c0 0 59.284 96.111 79.783 93.637 9.55-1.154 22.093-52.63-16.623-177.017"
                  fill="#000000"
                  p-id="26017"
                ></path>
                <path
                  d="M434.38261 316.917c-27.9 1.24-51.745-30.106-53.24-69.956-1.518-39.877 19.858-73.207 47.764-74.454 27.875-1.224 51.703 30.109 53.218 69.974 1.527 39.877-19.853 73.2-47.742 74.436m206.67-69.956c-1.494 39.85-25.34 71.194-53.24 69.956-27.888-1.238-49.269-34.559-47.742-74.435 1.513-39.868 25.341-71.201 53.216-69.974 27.909 1.247 49.285 34.576 47.767 74.453"
                  fill="#FFFFFF"
                  p-id="26018"
                ></path>
                <path
                  d="M683.94261 368.627c-7.323-17.609-81.062-37.227-172.353-37.227h-0.98c-91.29 0-165.031 19.618-172.352 37.227a6.244 6.244 0 0 0-0.535 2.505c0 1.269 0.393 2.414 1.006 3.386 6.168 9.765 88.054 58.018 171.882 58.018h0.98c83.827 0 165.71-48.25 171.881-58.016a6.352 6.352 0 0 0 1.002-3.395c0-0.897-0.2-1.736-0.531-2.498"
                  fill="#FAAD08"
                  p-id="26019"
                ></path>
                <path
                  d="M467.63161 256.377c1.26 15.886-7.377 30-19.266 31.542-11.907 1.544-22.569-10.083-23.836-25.978-1.243-15.895 7.381-30.008 19.25-31.538 11.927-1.549 22.607 10.088 23.852 25.974m73.097 7.935c2.533-4.118 19.827-25.77 55.62-17.886 9.401 2.07 13.75 5.116 14.668 6.316 1.355 1.77 1.726 4.29 0.352 7.684-2.722 6.725-8.338 6.542-11.454 5.226-2.01-0.85-26.94-15.889-49.905 6.553-1.579 1.545-4.405 2.074-7.085 0.242-2.678-1.834-3.786-5.553-2.196-8.135"
                  fill="#000000"
                  p-id="26020"
                ></path>
                <path
                  d="M504.33261 584.495h-0.967c-63.568 0.752-140.646-7.504-215.286-21.92-6.391 36.262-10.25 81.838-6.936 136.196 8.37 137.384 91.62 223.736 220.118 224.996H506.48461c128.498-1.26 211.748-87.612 220.12-224.996 3.314-54.362-0.547-99.938-6.94-136.203-74.654 14.423-151.745 22.684-215.332 21.927"
                  fill="#FFFFFF"
                  p-id="26021"
                ></path>
                <path
                  d="M323.27461 577.016v137.468s64.957 12.705 130.031 3.91V591.59c-41.225-2.262-85.688-7.304-130.031-14.574"
                  fill="#EB1C26"
                  p-id="26022"
                ></path>
                <path
                  d="M788.09761 432.536s-121.98 40.387-283.743 41.539h-0.962c-161.497-1.147-283.328-41.401-283.744-41.539l-40.854 106.952c102.186 32.31 228.837 53.135 324.598 51.926l0.96-0.002c95.768 1.216 222.4-19.61 324.6-51.924l-40.855-106.952z"
                  fill="#EB1C26"
                  p-id="26023"
                ></path>
              </svg>
            </button>
          </div>
        </div>

        <!-- 密码登录选项和注册链接 - 仅在登录模式且非第三方登录时显示 -->
        <div
          v-if="
            mode === 'login' && loginMethod !== 'wechat' && loginMethod !== 'qq'
          "
          class="mt-4 flex items-center justify-center gap-3 text-xs"
        >
          <button
            v-if="loginMethod !== 'password'"
            @click="switchToPassword"
            class="text-[var(--color-text-200)] transition-colors hover:text-[var(--color-primary-100)]"
          >
            {{ t('login.passwordLogin') }}
          </button>
          <button
            v-else
            @click="switchToVerification"
            class="text-[var(--color-text-200)] transition-colors hover:text-[var(--color-primary-100)]"
          >
            {{ t('login.codeLogin') }}
          </button>
          <span class="text-[var(--color-text-200)]/50">|</span>
          <span class="text-[var(--color-text-200)]">
            {{ t('login.noAccount') }}
            <button
              @click="switchToRegister"
              class="font-medium text-[var(--color-primary-100)] transition-colors hover:text-[var(--color-primary-200)]"
            >
              {{ t('login.register') }}
            </button>
          </span>
        </div>

        <!-- 注册模式下的返回登录链接 -->
        <div
          v-if="
            mode === 'register' &&
            loginMethod !== 'wechat' &&
            loginMethod !== 'qq'
          "
          class="mt-4 flex items-center justify-center gap-3 text-xs"
        >
          <span class="text-[var(--color-text-200)]">
            {{ t('register.hasAccount') }}
            <button
              @click="switchToLogin"
              class="font-medium text-[var(--color-primary-100)] transition-colors hover:text-[var(--color-primary-200)]"
            >
              {{ t('register.toLogin') }}
            </button>
          </span>
        </div>

        <!-- 第三方登录二维码区域 -->
        <div
          v-if="loginMethod === 'wechat' || loginMethod === 'qq'"
          class="mt-3"
        >
          <div class="mica-card-inner rounded-xl p-5 text-center">
            <!-- 微信/QQ 切换按钮 -->
            <div class="mb-4 flex justify-center gap-3">
              <button
                @click="loginMethod = 'wechat'"
                class="flex h-9 w-9 items-center justify-center rounded-full transition-all duration-200"
                :class="
                  loginMethod === 'wechat'
                    ? 'bg-[#09BB07]/20 text-[#09BB07] ring-2 ring-[#09BB07]/50'
                    : 'bg-[#09BB07]/10 text-[#09BB07] hover:scale-110 hover:bg-[#09BB07]/20'
                "
                :title="
                  mode === 'register'
                    ? t('register.wechatRegister')
                    : t('login.wechatLogin')
                "
              >
                <svg
                  class="h-5 w-5"
                  viewBox="0 0 1024 1024"
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  p-id="11368"
                >
                  <path
                    d="M683.058 364.695c11 0 22 1.016 32.943 1.976C686.564 230.064 538.896 128 370.681 128c-188.104 0.66-342.237 127.793-342.237 289.226 0 93.068 51.379 169.827 136.725 229.256L130.72 748.43l119.796-59.368c42.918 8.395 77.37 16.79 119.742 16.79 11 0 21.46-0.48 31.914-1.442a259.168 259.168 0 0 1-10.455-71.358c0.485-148.002 128.744-268.297 291.403-268.297l-0.06-0.06z m-184.113-91.992c25.99 0 42.913 16.79 42.913 42.575 0 25.188-16.923 42.579-42.913 42.579-25.45 0-51.38-16.85-51.38-42.58 0-25.784 25.93-42.574 51.38-42.574z m-239.544 85.154c-25.384 0-51.374-16.85-51.374-42.58 0-25.784 25.99-42.574 51.374-42.574 25.45 0 42.918 16.79 42.918 42.575 0 25.188-16.924 42.579-42.918 42.579z m736.155 271.655c0-135.647-136.725-246.527-290.983-246.527-162.655 0-290.918 110.88-290.918 246.527 0 136.128 128.263 246.587 290.918 246.587 33.972 0 68.423-8.395 102.818-16.85l93.809 50.973-25.93-84.677c68.907-51.93 120.286-119.815 120.286-196.033z m-385.275-42.58c-16.923 0-34.452-16.79-34.452-34.179 0-16.79 17.529-34.18 34.452-34.18 25.99 0 42.918 16.85 42.918 34.18 0 17.39-16.928 34.18-42.918 34.18z m188.165 0c-16.984 0-33.972-16.79-33.972-34.179 0-16.79 16.927-34.18 33.972-34.18 25.93 0 42.913 16.85 42.913 34.18 0 17.39-16.983 34.18-42.913 34.18z"
                    fill="#09BB07"
                    p-id="11369"
                  ></path>
                </svg>
              </button>
              <button
                @click="loginMethod = 'qq'"
                class="flex h-9 w-9 items-center justify-center rounded-full transition-all duration-200"
                :class="
                  loginMethod === 'qq'
                    ? 'bg-[#FAAD08]/20 text-[#FAAD08] ring-2 ring-[#FAAD08]/50'
                    : 'bg-[#FAAD08]/10 text-[#FAAD08] hover:scale-110 hover:bg-[#FAAD08]/20'
                "
                :title="
                  mode === 'register'
                    ? t('register.qqRegister')
                    : t('login.qqLogin')
                "
              >
                <svg
                  class="h-5 w-5"
                  viewBox="0 0 1024 1024"
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  p-id="26013"
                >
                  <path
                    d="M511.09761 957.257c-80.159 0-153.737-25.019-201.11-62.386-24.057 6.702-54.831 17.489-74.252 30.864-16.617 11.439-14.546 23.106-11.55 27.816 13.15 20.689 225.583 13.211 286.912 6.767v-3.061z"
                    fill="#FAAD08"
                    p-id="26014"
                  ></path>
                  <path
                    d="M496.65061 957.257c80.157 0 153.737-25.019 201.11-62.386 24.057 6.702 54.83 17.489 74.253 30.864 16.616 11.439 14.543 23.106 11.55 27.816-13.15 20.689-225.584 13.211-286.914 6.767v-3.061z"
                    fill="#FAAD08"
                    p-id="26015"
                  ></path>
                  <path
                    d="M497.12861 474.524c131.934-0.876 237.669-25.783 273.497-35.34 8.541-2.28 13.11-6.364 13.11-6.364 0.03-1.172 0.542-20.952 0.542-31.155C784.27761 229.833 701.12561 57.173 496.64061 57.162 292.15661 57.173 209.00061 229.832 209.00061 401.665c0 10.203 0.516 29.983 0.547 31.155 0 0 3.717 3.821 10.529 5.67 33.078 8.98 140.803 35.139 276.08 36.034h0.972z"
                    fill="#000000"
                    p-id="26016"
                  ></path>
                  <path
                    d="M860.28261 619.782c-8.12-26.086-19.204-56.506-30.427-85.72 0 0-6.456-0.795-9.718 0.148-100.71 29.205-222.773 47.818-315.792 46.695h-0.962C410.88561 582.017 289.65061 563.617 189.27961 534.698 185.44461 533.595 177.87261 534.063 177.87261 534.063 166.64961 563.276 155.56661 593.696 147.44761 619.782 108.72961 744.168 121.27261 795.644 130.82461 796.798c20.496 2.474 79.78-93.637 79.78-93.637 0 97.66 88.324 247.617 290.576 248.996a718.01 718.01 0 0 1 5.367 0C708.80161 950.778 797.12261 800.822 797.12261 703.162c0 0 59.284 96.111 79.783 93.637 9.55-1.154 22.093-52.63-16.623-177.017"
                    fill="#000000"
                    p-id="26017"
                  ></path>
                  <path
                    d="M434.38261 316.917c-27.9 1.24-51.745-30.106-53.24-69.956-1.518-39.877 19.858-73.207 47.764-74.454 27.875-1.224 51.703 30.109 53.218 69.974 1.527 39.877-19.853 73.2-47.742 74.436m206.67-69.956c-1.494 39.85-25.34 71.194-53.24 69.956-27.888-1.238-49.269-34.559-47.742-74.435 1.513-39.868 25.341-71.201 53.216-69.974 27.909 1.247 49.285 34.576 47.767 74.453"
                    fill="#FFFFFF"
                    p-id="26018"
                  ></path>
                  <path
                    d="M683.94261 368.627c-7.323-17.609-81.062-37.227-172.353-37.227h-0.98c-91.29 0-165.031 19.618-172.352 37.227a6.244 6.244 0 0 0-0.535 2.505c0 1.269 0.393 2.414 1.006 3.386 6.168 9.765 88.054 58.018 171.882 58.018h0.98c83.827 0 165.71-48.25 171.881-58.016a6.352 6.352 0 0 0 1.002-3.395c0-0.897-0.2-1.736-0.531-2.498"
                    fill="#FAAD08"
                    p-id="26019"
                  ></path>
                  <path
                    d="M467.63161 256.377c1.26 15.886-7.377 30-19.266 31.542-11.907 1.544-22.569-10.083-23.836-25.978-1.243-15.895 7.381-30.008 19.25-31.538 11.927-1.549 22.607 10.088 23.852 25.974m73.097 7.935c2.533-4.118 19.827-25.77 55.62-17.886 9.401 2.07 13.75 5.116 14.668 6.316 1.355 1.77 1.726 4.29 0.352 7.684-2.722 6.725-8.338 6.542-11.454 5.226-2.01-0.85-26.94-15.889-49.905 6.553-1.579 1.545-4.405 2.074-7.085 0.242-2.678-1.834-3.786-5.553-2.196-8.135"
                    fill="#000000"
                    p-id="26020"
                  ></path>
                  <path
                    d="M504.33261 584.495h-0.967c-63.568 0.752-140.646-7.504-215.286-21.92-6.391 36.262-10.25 81.838-6.936 136.196 8.37 137.384 91.62 223.736 220.118 224.996H506.48461c128.498-1.26 211.748-87.612 220.12-224.996 3.314-54.362-0.547-99.938-6.94-136.203-74.654 14.423-151.745 22.684-215.332 21.927"
                    fill="#FFFFFF"
                    p-id="26021"
                  ></path>
                  <path
                    d="M323.27461 577.016v137.468s64.957 12.705 130.031 3.91V591.59c-41.225-2.262-85.688-7.304-130.031-14.574"
                    fill="#EB1C26"
                    p-id="26022"
                  ></path>
                  <path
                    d="M788.09761 432.536s-121.98 40.387-283.743 41.539h-0.962c-161.497-1.147-283.328-41.401-283.744-41.539l-40.854 106.952c102.186 32.31 228.837 53.135 324.598 51.926l0.96-0.002c95.768 1.216 222.4-19.61 324.6-51.924l-40.855-106.952z"
                    fill="#EB1C26"
                    p-id="26023"
                  ></path>
                </svg>
              </button>
            </div>

            <div class="mb-3 text-sm font-medium text-[var(--color-text-100)]">
              {{
                loginMethod === 'wechat'
                  ? mode === 'register'
                    ? t('register.wechatRegister')
                    : t('login.wechatLogin')
                  : mode === 'register'
                    ? t('register.qqRegister')
                    : t('login.qqLogin')
              }}
            </div>
            <!-- 二维码占位区域 -->
            <div
              class="mx-auto mb-3 flex h-36 w-36 items-center justify-center rounded-lg border-2 border-dashed border-[var(--color-text-200)]/30 bg-[var(--color-bg-100)]/30"
            >
              <div class="text-center text-[var(--color-text-200)]">
                <svg
                  class="mx-auto mb-1.5 h-9 w-9"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.5"
                    d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                  />
                </svg>
                <span class="text-xs">{{ t('login.qrCodePlaceholder') }}</span>
              </div>
            </div>
            <p class="text-xs text-[var(--color-text-200)]">
              {{
                mode === 'register'
                  ? t('register.qrCodeTip')
                  : t('login.qrCodeTip')
              }}
            </p>
            <!-- 返回按钮 -->
            <button
              v-if="mode === 'login'"
              @click="switchToVerification"
              class="mt-3 text-xs text-[var(--color-primary-100)] transition-colors hover:text-[var(--color-primary-200)]"
            >
              {{ t('login.backToCodeLogin') }}
            </button>
            <button
              v-else
              @click="loginMethod = 'phone'"
              class="mt-3 text-xs text-[var(--color-primary-100)] transition-colors hover:text-[var(--color-primary-200)]"
            >
              {{ t('register.backToVerify') }}
            </button>
          </div>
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

/* 内部云母卡片 - 用于第三方登录区域 */
.mica-card-inner {
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.15) 0%,
    rgba(255, 255, 255, 0.08) 100%
  );
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  border: 1px solid rgba(255, 255, 255, 0.18);
}

.dark .mica-card-inner {
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.05) 0%,
    rgba(255, 255, 255, 0.02) 100%
  );
  border: 1px solid rgba(255, 255, 255, 0.08);
}
</style>
