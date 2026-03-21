import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type Locale = 'zh' | 'en'

export const useLocaleStore = defineStore('locale', () => {
  // 当前语言
  const currentLocale = ref<Locale>('zh')

  // 语言选项
  const locales = [
    { code: 'zh' as Locale, label: '中文', flag: '🇨🇳' },
    { code: 'en' as Locale, label: 'English', flag: '🇺🇸' },
  ]

  // 切换语言
  const setLocale = (locale: Locale) => {
    currentLocale.value = locale
    document.documentElement.lang = locale
    // 可以在这里添加其他语言切换逻辑，如加载语言包等
  }

  // 是否是中文
  const isZh = computed(() => currentLocale.value === 'zh')

  // 是否是英文
  const isEn = computed(() => currentLocale.value === 'en')

  // 获取当前语言的标签
  const currentLabel = computed(() => {
    return locales.find((l) => l.code === currentLocale.value)?.label || '中文'
  })

  // 获取当前语言的国旗
  const currentFlag = computed(() => {
    return locales.find((l) => l.code === currentLocale.value)?.flag || '🇨🇳'
  })

  return {
    currentLocale,
    locales,
    setLocale,
    isZh,
    isEn,
    currentLabel,
    currentFlag,
  }
})
