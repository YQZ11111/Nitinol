// ============================================================
// Pinia stores：认证 / 偏好（主题 + 适老化）
// ============================================================
import { defineStore } from 'pinia'
import { api } from '@/api/client'
import type { Preferences, User, MoodResult, HealthPoint, MedicalRecord, Member, Appointment, Hospital, DoctorAvailability, MoodQuestion } from '@nitinol/shared'

// ---------- 认证 ----------
export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    loaded: false,
    // 个人数据缓存（登录后拉取）
    appointments: [] as Appointment[],
    records: [] as MedicalRecord[],
    members: [] as Member[],
    health: [] as HealthPoint[],
    moodHistory: [] as MoodResult[]
  }),
  getters: {
    isLoggedIn: (s) => !!s.user,
    displayName: (s) => s.user?.name || s.user?.phone?.slice(-4) || '游客'
  },
  actions: {
    async fetchMe() {
      try {
        const { user } = await api.me()
        this.user = user
      } catch {
        this.user = null
      }
      this.loaded = true
      if (this.user) {
        // 已登录但本地无显式主题（如新设备）：采纳服务端偏好
        usePrefsStore().syncFromServer(this.user.preferences)
        await this.refreshAll()
      }
    },
    async refreshAll() {
      if (!this.user) return
      const [appts, recs, mems, health] = await Promise.allSettled([
        api.appointments(),
        api.records(),
        api.members(),
        api.health()
      ])
      if (appts.status === 'fulfilled') this.appointments = appts.value.appointments
      if (recs.status === 'fulfilled') this.records = recs.value.records
      if (mems.status === 'fulfilled') this.members = mems.value.members
      if (health.status === 'fulfilled') this.health = health.value.points
    },
    async login(phone: string, password: string) {
      const { user } = await api.login(phone, password)
      this.user = user
      await this.refreshAll()
      const prefs = usePrefsStore()
      prefs.syncFromServer(user.preferences)
    },
    async register(input: { name: string; phone: string; password: string; gender?: string; birthYear?: string }) {
      const { user } = await api.register(input)
      this.user = user
      await this.refreshAll()
    },
    async logout() {
      try {
        await api.logout()
      } finally {
        this.user = null
        this.appointments = []
        this.records = []
        this.members = []
        this.health = []
        this.moodHistory = []
      }
    }
  }
})

// ---------- 偏好 ----------
const LS_THEME = 'nitinol-theme'
const LS_ELDERLY = 'nitinol-elderly'

/** 读取本地主题选择：'system' = 用户未手动选过，跟随系统 */
function loadTheme(): 'light' | 'dark' | 'system' {
  const v = localStorage.getItem(LS_THEME)
  if (v === 'light' || v === 'dark') return v
  // 清掉旧版三态遗留的 'system' 字面值，今后仅持久化用户的显式选择
  if (v !== null) localStorage.removeItem(LS_THEME)
  return 'system'
}

export const usePrefsStore = defineStore('prefs', {
  state: () => ({
    /** 'light' | 'dark' = 用户手动选择过并持久化；'system' = 跟随系统 */
    theme: loadTheme(),
    /** 系统当前深色状态（响应式，供未手动选择的用户实时跟随） */
    systemDark: typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : false,
    elderly: localStorage.getItem(LS_ELDERLY) === '1'
  }),
  getters: {
    /** 是否已手动选择过主题 */
    overridden: (s) => s.theme !== 'system',
    isDark: (s) => s.theme === 'dark' || (s.theme === 'system' && s.systemDark)
  },
  actions: {
    apply() {
      const root = document.documentElement
      root.classList.toggle('dark', this.isDark)
      root.classList.toggle('elderly', this.elderly)
    },
    /** 深 / 浅两态切换：一旦手动选择就持久化（本地 + 服务端），不再跟随系统 */
    toggleTheme() {
      this.theme = this.isDark ? 'light' : 'dark'
      localStorage.setItem(LS_THEME, this.theme)
      this.apply()
      void this.pushToServer()
    },
    setElderly(on: boolean) {
      this.elderly = on
      localStorage.setItem(LS_ELDERLY, on ? '1' : '0')
      this.apply()
      void this.pushToServer()
    },
    /** 登录后同步服务端偏好：本地未手动选过才采纳服务端；本地选过则本地优先（并推送收敛） */
    syncFromServer(prefs?: Preferences) {
      if (!prefs) return
      if (this.theme === 'system' && (prefs.theme === 'light' || prefs.theme === 'dark')) {
        this.theme = prefs.theme
        localStorage.setItem(LS_THEME, this.theme)
        this.apply()
      }
    },
    async pushToServer() {
      const auth = useAuthStore()
      if (!auth.isLoggedIn) return
      try {
        const patch: Partial<Preferences> = { elderly: this.elderly }
        // 仅在用户手动选过主题时才同步具体值，避免 'system' 覆盖服务端已存主题
        if (this.theme !== 'system') patch.theme = this.theme
        await api.updatePreferences(patch)
      } catch {
        /* 未登录或网络失败则忽略 */
      }
    },
    watchSystem() {
      const mq = window.matchMedia('(prefers-color-scheme: dark)')
      mq.addEventListener('change', (e) => {
        this.systemDark = e.matches
        this.apply()
      })
    }
  }
})
