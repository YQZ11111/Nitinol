<script setup lang="ts">
// ============================================================
// 聊天输入区：文本 / 图片上传 / 停止
// ============================================================
import { ref } from 'vue'
import { Send, ImagePlus, Loader2 } from 'lucide-vue-next'
import { useChatStore } from '@/stores/chat'
import { api } from '@/api/client'
import { toast } from '@/ui/toast'

const chat = useChatStore()
const input = ref('')
const fileEl = ref<HTMLInputElement | null>(null)
const uploading = ref(false)
const pendingImages = ref<{ id: string; url: string; name: string }[]>([])

async function send() {
  const text = input.value.trim()
  const imageIds = pendingImages.value.map((i) => i.id)
  if (!text && imageIds.length === 0) return
  if (chat.sending) return
  const payload = text || '请帮我看一下这张图片'
  input.value = ''
  pendingImages.value = []
  await chat.send(payload, imageIds)
}

function onPick() {
  fileEl.value?.click()
}

async function onFile(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  ;(e.target as HTMLInputElement).value = ''
  if (!f) return
  if (f.size > 5 * 1024 * 1024) {
    toast.warn('图片不能超过 5MB')
    return
  }
  uploading.value = true
  try {
    const up = await api.upload(f)
    pendingImages.value.push(up)
  } catch (err) {
    toast.error(err instanceof Error ? err.message : '上传失败')
  } finally {
    uploading.value = false
  }
}
</script>

<template>
  <div class="border-t border-ink-100 p-3 dark:border-white/8">
    <!-- 待发送图片预览 -->
    <div v-if="pendingImages.length" class="mb-2 flex gap-2">
      <div v-for="img in pendingImages" :key="img.id" class="relative">
        <img :src="img.url" class="h-14 w-14 rounded-lg border border-ink-100 object-cover dark:border-white/10" alt="待发送" />
        <button
          class="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-ink-800 text-xs text-white"
          @click="pendingImages = pendingImages.filter((x) => x.id !== img.id)"
        >
          ×
        </button>
      </div>
    </div>
    <div class="flex items-end gap-2">
      <button class="btn btn-ghost h-10 w-10 shrink-0 !px-0" title="上传照片（蛇/伤口/报告）" @click="onPick">
        <ImagePlus v-if="!uploading" class="h-5 w-5" />
        <Loader2 v-else class="h-5 w-5 animate-spin" />
      </button>
      <input ref="fileEl" type="file" accept="image/jpeg,image/png,image/webp,image/gif" class="hidden" @change="onFile" />
      <textarea
        v-model="input"
        rows="1"
        class="input max-h-32 min-h-10 flex-1 resize-none py-2.5"
        placeholder="和涅缇诺说说你的情况…（Enter 发送，Shift+Enter 换行）"
        @keydown.enter.exact.prevent="send"
      />
      <button
        v-if="chat.sending"
        class="btn btn-outline h-10 w-10 shrink-0 !px-0"
        title="停止生成"
        @click="chat.stop()"
      >
        <span class="inline-block h-3 w-3 rounded-[3px] bg-current" />
      </button>
      <button v-else class="btn btn-primary h-10 w-10 shrink-0 !px-0" :disabled="!input.trim() && pendingImages.length === 0" @click="send">
        <Send class="h-4.5 w-4.5" />
      </button>
    </div>
    <p class="mt-1.5 text-center text-[11px] text-ink-300 dark:text-ink-500">
      演示数据 · 医疗问题请以医生面诊为准 · 紧急情况拨打 120
    </p>
  </div>
</template>
