<script setup lang="ts">
import { useRouter } from 'vue-router'
const router = useRouter()
</script>

<template>
  <div class="flex min-h-[65vh] flex-col items-center justify-center px-4 py-16 text-center">
    <div class="relative">
      <span class="text-8xl">🩺</span>
      <span class="absolute -right-6 -top-2 rotate-12 rounded-lg bg-brand-600 px-2 py-0.5 text-lg font-bold text-white shadow-[var(--shadow-soft)]">404</span>
    </div>
    <h1 class="mt-6 text-2xl font-bold md:text-3xl">哎呀，这页「走丢」了</h1>
    <p class="mt-2 max-w-md text-sm leading-relaxed text-ink-400">
      就像记忆金属偶尔被弯折，页面也会迷路——但没关系，点下面就能回到正轨。
    </p>
    <div class="mt-6 flex flex-wrap justify-center gap-3">
      <button class="btn btn-primary" @click="router.push('/')">🏠 回首页</button>
      <button class="btn btn-secondary" @click="router.push('/chat')">💬 问问涅缇诺</button>
      <button class="btn btn-ghost" @click="router.back()">← 返回上一页</button>
    </div>
    <p class="mt-8 text-xs text-ink-300">需要帮助？拨打 120（紧急）· 心理援助热线 12356</p>
  </div>
</template>
