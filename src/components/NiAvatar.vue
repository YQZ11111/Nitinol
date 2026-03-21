<script setup lang="ts">
/**
 * 涅缇诺 Ni 头像组件
 * 使用 Frizon 字体显示 "Ni"，红底白字
 * 适用于所有页面的品牌标识
 */
interface Props {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  rounded?: 'full' | 'lg' | 'md'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  rounded: 'full',
})

// 尺寸配置
const sizeClasses = {
  sm: 'h-6 w-6 text-xs',
  md: 'h-8 w-8 text-sm',
  lg: 'h-10 w-10 text-base',
  xl: 'h-12 w-12 text-lg',
}

// 圆角配置
const roundedClasses = {
  full: 'rounded-full',
  lg: 'rounded-lg',
  md: 'rounded-md',
}
</script>

<template>
  <div
    class="flex items-center justify-center bg-[var(--color-primary-100)] font-bold text-white shadow-sm"
    :class="[sizeClasses[props.size], roundedClasses[props.rounded]]"
  >
    <span class="font-heading-en tracking-tight">Ni</span>
  </div>
</template>
