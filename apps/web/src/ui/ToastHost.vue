<script setup lang="ts">
import { toastState } from './toast'
</script>

<template>
  <div class="pointer-events-none fixed inset-x-0 top-16 z-[60] flex flex-col items-center gap-2 px-4">
    <div
      v-for="t in toastState.items"
      :key="t.id"
      class="card msg-enter-active pointer-events-auto max-w-md px-4 py-2.5 text-sm shadow-[var(--shadow-pop)]"
      :class="{
        'border-l-4 border-l-brand-500': t.kind === 'info',
        'border-l-4 border-l-ok': t.kind === 'ok',
        'border-l-4 border-l-warn': t.kind === 'warn',
        'border-l-4 border-l-danger': t.kind === 'error'
      }"
    >
      {{ t.text }}
    </div>
  </div>
</template>
