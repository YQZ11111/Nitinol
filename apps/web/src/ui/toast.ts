// 全局 toast：import { toast } from '@/ui/toast' 后 toast.show('...')
import { reactive } from 'vue'

export interface ToastItem {
  id: number
  text: string
  kind: 'info' | 'ok' | 'warn' | 'error'
}

export const toastState = reactive<{ items: ToastItem[] }>({ items: [] })

let seq = 0

function show(text: string, kind: ToastItem['kind'] = 'info', ttl = 3200) {
  const id = ++seq
  toastState.items.push({ id, text, kind })
  setTimeout(() => {
    toastState.items = toastState.items.filter((t) => t.id !== id)
  }, ttl)
}

export const toast = {
  show,
  ok: (t: string) => show(t, 'ok'),
  warn: (t: string) => show(t, 'warn'),
  error: (t: string) => show(t, 'error', 5000)
}
