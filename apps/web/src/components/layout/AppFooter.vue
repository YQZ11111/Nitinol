<script setup lang="ts">
const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-t border-ink-100/80 dark:border-white/8">
    <div class="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-4">
      <div class="md:col-span-2">
        <p class="text-lg font-bold text-ink-900 dark:text-white">涅缇诺 Nitinol</p>
        <p class="mt-3 max-w-md text-sm leading-relaxed text-ink-400">
          取名自记忆金属「镍钛诺 Ni-Ti-Nol」——无论被弯折多少次，总能恢复原状。我们希望做你健康路上那个总能帮你「恢复原状」的伙伴。
        </p>
        <p class="mt-2 text-xs text-ink-400">🚑 紧急情况请直接拨打 120，不要依赖 AI 咨询。</p>
      </div>
      <div>
        <p class="mb-3 text-sm font-semibold text-ink-700 dark:text-ink-200">快速入口</p>
        <ul class="space-y-2 text-sm text-ink-400">
          <li><RouterLink to="/appointment" class="hover:text-brand-600">预约挂号</RouterLink></li>
          <li><RouterLink to="/chat" class="hover:text-brand-600">问诊助手</RouterLink></li>
          <li><RouterLink to="/profile" class="hover:text-brand-600">我的病历本</RouterLink></li>
        </ul>
      </div>
      <div>
        <p class="mb-3 text-sm font-semibold text-ink-700 dark:text-ink-200">关于</p>
        <ul class="space-y-2 text-sm text-ink-400">
          <li><RouterLink to="/about" class="hover:text-brand-600">关于我们</RouterLink></li>
          <li><RouterLink to="/about#faq" class="hover:text-brand-600">常见问题</RouterLink></li>
          <li><a href="tel:12356" class="hover:text-brand-600">心理援助热线 12356</a></li>
        </ul>
      </div>
    </div>
    <div class="border-t border-ink-100/80 py-4 text-center text-xs text-ink-400 dark:border-white/8">
      © {{ year }} 涅缇诺 Nitinol · 演示项目，站内数据均为虚构，不构成任何医疗建议
    </div>
  </footer>
</template>
