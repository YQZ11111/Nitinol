import { computed } from 'vue'
import { useLocaleStore } from '@/stores/locale'
import zh from '@/locales/zh'
import en from '@/locales/en'

const messages = {
  zh,
  en,
}

export function useI18n() {
  const localeStore = useLocaleStore()

  // 当前语言的消息
  const t = computed(() => {
    return messages[localeStore.currentLocale]
  })

  // 翻译函数
  const translate = (key: string, params?: Record<string, string | number>) => {
    const keys = key.split('.')
    let value: unknown = t.value

    for (const k of keys) {
      value = value?.[k]
      if (value === undefined) return key
    }

    if (typeof value === 'string' && params) {
      return value.replace(/\{(\w+)\}/g, (match, key) => {
        return String(params[key] ?? match)
      })
    }

    return value || key
  }

  return {
    t: translate,
    locale: computed(() => localeStore.currentLocale),
    currentLang: computed(() => localeStore.currentLocale),
    setLocale: localeStore.setLocale,
    isZh: computed(() => localeStore.isZh),
    isEn: computed(() => localeStore.isEn),
  }
}
