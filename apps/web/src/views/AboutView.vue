<script setup lang="ts">
const values = [
  { icon: '🫶', title: '人本', desc: '为初到异地的病人、老年人和孩子而设计，把复杂的事变简单。' },
  { icon: '🤝', title: '连接', desc: '连接患者与医院信息网，让排班、公告、挂号不再靠猜。' },
  { icon: '🌱', title: '克制', desc: '涉及利益的功能（如医生评价）审慎推进，健康数据永远属于用户。' }
]

const roadmap = [
  { phase: '第一阶段 · 已上线', title: '全栈 + 真 Agent', desc: 'Hono 后端 + SQLite 数据库 + GLM 大模型 Agent（17 个工具）：真实余量的站内挂号、流式对话、就诊摘要、心情晴雨表、提案确认式写操作。' },
  { phase: '第二阶段 · 规划中', title: '多院联合与医保衔接', desc: '把身份信息交给涅缇诺代办跨院挂号，直至付费与医保结算环节。' },
  { phase: '第三阶段 · 远期', title: '深度健康管理', desc: 'AI 辅助解读检查报告、慢病随访提醒；在隐私可控的前提下审慎探索医生评价。' }
]

const faqs = [
  { q: '涅缇诺能替代医生看病吗？', a: '不能。涅缇诺是 AI 伙伴，负责信息整理、导航与陪伴，帮助你更快获得专业医疗资源；诊断与治疗必须由执业医师完成。紧急情况请直接拨打 120。' },
  { q: '我的病历数据安全吗？', a: '演示环境数据保存在本地 SQLite 数据库中。密码使用 scrypt 加盐哈希，会话以 httpOnly Cookie 传递。正式产品中病历将默认加密、仅本人可见。' },
  { q: '为什么有的医院只能站外跳转？', a: '多院联合挂号涉及医院间合作与系统对接（也是行业公认的难点）。目前演示支持 4 家医院站内挂号，其余合作医院通过跳转其官方平台完成，后续逐步扩展。' },
  { q: '「心情晴雨表」结果代表我有抑郁症吗？', a: '不代表。它改编自通用筛查量表、以友好形式呈现，仅用于自我参考。若分数偏高或持续困扰，请到精神心理科就诊，或拨打全国心理援助热线 12356。' },
  { q: '涅缇诺的回答是真人写的吗？', a: '不是。回答由 GLM 大模型实时生成，医院、医生、排班等事实信息全部通过站内工具查询真实（演示）数据库，模型不编造数据；写操作（预约、存档）必须经你确认后执行。当模型服务不可用时，会自动降级为本地规则引擎继续为你服务。' }
]
</script>

<template>
  <div class="-mx-4 -mt-6">
    <!-- 品牌故事 -->
    <section class="hero-mesh rounded-b-[28px] py-16 text-white md:py-20">
      <div class="mx-auto max-w-4xl px-4 text-center">
        <span class="badge mb-4 border-white/25 bg-white/10 font-normal tracking-wide">Ni · Ti · Nol —— 镍 47.5% · 钛 52.5%</span>
        <h1 class="text-3xl font-bold leading-tight md:text-4xl">名字，来自一段会「记住形状」的金属</h1>
        <p class="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-brand-100 md:text-base">
          镍钛诺（Nitinol）是一种形状记忆合金：无论被弯折、扭曲多少次，只要回到合适的温度，它总能恢复原来的形状。
          我们希望「涅缇诺」也能这样陪着你——在陌生的城市生病时、在不知道如何挂号时、在深夜情绪低谷时，
          帮你把健康这件事，一点点恢复原状。
        </p>
        <div class="mt-8 flex flex-wrap justify-center gap-3">
          <RouterLink to="/chat" class="btn border-0 bg-white text-brand-800 shadow-[var(--shadow-soft)] hover:bg-brand-50">和涅缇诺打个招呼</RouterLink>
          <RouterLink to="/appointment" class="btn border border-white/35 bg-white/10 text-white hover:bg-white/20">体验预约挂号</RouterLink>
        </div>
      </div>
    </section>

    <!-- 使命 -->
    <section class="mx-auto max-w-7xl px-4 py-14">
      <div class="text-center">
        <h2 class="text-2xl font-bold md:text-3xl">我们为什么做这件事</h2>
        <p class="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-ink-500 dark:text-ink-300">
          一个初到异地的人发烧了，不知道去哪家医院；一位老人想挂号，面对自助机手足无措；一个孩子在深夜难受，家长满心慌张。
          医疗资源就在那里，但「找到它、用对它」的门槛，不该这么高。
          涅缇诺是一个主要面向 C 端的项目：做每个人的随身医疗智能助理，帮助大家获得必要的健康保障。
        </p>
      </div>
      <div class="mt-8 grid gap-4 md:grid-cols-3">
        <div v-for="v in values" :key="v.title" class="card">
          <div class="p-6 text-center">
            <span class="text-4xl">{{ v.icon }}</span>
            <h3 class="mt-2 font-bold">{{ v.title }}</h3>
            <p class="mt-1 text-sm leading-relaxed text-ink-400">{{ v.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 技术架构（新增，体现 v2 差异） -->
    <section class="bg-ink-50/70 py-14 dark:bg-white/[0.03]">
      <div class="mx-auto max-w-7xl px-4">
        <h2 class="text-center text-2xl font-bold md:text-3xl">在它的背后</h2>
        <p class="mt-2 text-center text-sm text-ink-400">不是静态演示页——一套完整的全栈系统，和一个会自己查资料的 AI</p>
        <div class="mt-8 grid gap-4 md:grid-cols-4">
          <div class="card p-5">
            <p class="text-xs font-semibold tracking-wide text-brand-600 dark:text-brand-300">前端</p>
            <h3 class="mt-1 font-bold">Vue 3 + Vite</h3>
            <p class="mt-1.5 text-xs leading-relaxed text-ink-400">TypeScript · Tailwind v4 设计系统 · 深色/适老化/移动端三态 · SSE 流式渲染 · Markdown 安全净化</p>
          </div>
          <div class="card p-5">
            <p class="text-xs font-semibold tracking-wide text-brand-600 dark:text-brand-300">后端</p>
            <h3 class="mt-1 font-bold">Hono + SQLite</h3>
            <p class="mt-1.5 text-xs leading-relaxed text-ink-400">scrypt 密码哈希 · httpOnly 会话 · Zod 全量校验 · 限流 · 安全响应头 · drizzle 迁移</p>
          </div>
          <div class="card p-5">
            <p class="text-xs font-semibold tracking-wide text-brand-600 dark:text-brand-300">Agent</p>
            <h3 class="mt-1 font-bold">GLM 工具循环</h3>
            <p class="mt-1.5 text-xs leading-relaxed text-ink-400">智谱 glm-4.7-flash · 17 个工具（查医院/排班/公告/病历…） · 写操作仅经用户确认的提案 · 本地急症护栏先行 · 故障自动降级规则引擎</p>
          </div>
          <div class="card p-5">
            <p class="text-xs font-semibold tracking-wide text-brand-600 dark:text-brand-300">数据</p>
            <h3 class="mt-1 font-bold">真实余量模型</h3>
            <p class="mt-1.5 text-xs leading-relaxed text-ink-400">排班 × 时段容量 × 已约人数 × 停诊例外 × 节假日规则，排队号与预计叫号由确定性算法生成</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 路线图 -->
    <section class="mx-auto max-w-4xl px-4 py-14">
      <h2 class="text-center text-2xl font-bold md:text-3xl">发展规划</h2>
      <div class="mt-8 space-y-4">
        <div v-for="(r, i) in roadmap" :key="r.phase" class="card">
          <div class="flex items-start gap-4 p-5">
            <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-400 font-bold text-white">
              {{ i + 1 }}
            </span>
            <div>
              <p class="text-xs font-semibold tracking-wide text-brand-600 dark:text-brand-300">{{ r.phase }}</p>
              <h3 class="mt-0.5 font-bold">{{ r.title }}</h3>
              <p class="mt-1 text-sm leading-relaxed text-ink-500 dark:text-ink-300">{{ r.desc }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section id="faq" class="bg-ink-50/70 py-14 dark:bg-white/[0.03]">
      <div class="mx-auto max-w-3xl px-4">
        <h2 class="text-center text-2xl font-bold md:text-3xl">常见问题</h2>
        <div class="mt-8 space-y-3">
          <details v-for="(f, i) in faqs" :key="i" class="card group p-5 [&_summary::-webkit-details-marker]:hidden" :open="i === 0">
            <summary class="flex cursor-pointer items-center justify-between font-semibold">
              {{ f.q }}
              <span class="text-ink-300 transition-transform group-open:rotate-45">＋</span>
            </summary>
            <p class="mt-2.5 text-sm leading-relaxed text-ink-500 dark:text-ink-300">{{ f.a }}</p>
          </details>
        </div>
      </div>
    </section>

    <!-- 免责声明 -->
    <section class="mx-auto max-w-3xl px-4 py-14">
      <div class="card p-6">
        <h3 class="font-bold">📄 免责声明与隐私说明</h3>
        <ul class="mt-3 space-y-2 text-sm leading-relaxed text-ink-500 dark:text-ink-300">
          <li>· 本站为演示项目，站内医院、医生、排班、公告等数据均为虚构，不构成任何医疗建议。</li>
          <li>· 涅缇诺 AI 的答复由大模型生成，仅供信息参考；诊断与治疗请遵医嘱。</li>
          <li>· 紧急情况（蛇咬伤、胸痛、大出血等）请立即拨打 120，不要等待 AI 回复。</li>
          <li>· 演示环境数据存储于本地数据库；请勿输入真实的个人敏感信息。</li>
          <li>· 心理援助热线：12356（全国统一心理援助热线）。</li>
        </ul>
      </div>
    </section>
  </div>
</template>
