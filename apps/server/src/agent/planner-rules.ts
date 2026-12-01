// ============================================================
// 规则规划器：无 LLM Key 或 LLM 故障时的降级引擎
// 移植自旧版 src/ai/engine.js 的状态机，输出统一的卡片与文本
// 状态存于 conversation.state: { phase, triage }
// ============================================================
import {
  EMERGENCY_GUIDES,
  MOOD_QUESTIONS,
  SLOTS,
  addDays,
  isDateKey,
  toDateKey,
  weekdayOf
} from '@nitinol/shared'
import type { AgentCard, TriageLevel } from '@nitinol/shared'
import type { Db } from '../db'
import { schema } from '../db'
import { eq, like, or } from 'drizzle-orm'
import { getHospital, hospitalAnnouncements, listHolidays, listDoctors, listHospitals } from '../services/catalog'
import { dayAvailability, doctorWindow, doctorsForDay } from '../services/booking'

const { departments, hospitals: hospitalsT } = schema

const has = (text: string, words: string[]) => words.some((w) => text.includes(w))

export interface RuleState {
  phase?: 'idle' | 'triage' | 'snake'
  triage?: { step: number; symptom: string; duration: string; meds: string; accompany: string; deptId: string }
  snakeStep?: number
}

export interface RuleOutcome {
  text: string
  cards: AgentCard[]
  suggestions: string[]
  state: RuleState
}

function detectDept(text: string): string {
  const pairs: [string, string[]][] = [
    ['d03', ['孩子', '宝宝', '小孩', '儿童', '女儿', '儿子', '娃']],
    ['d04', ['月经', '怀孕', '孕妇', '白带', '例假', '妇科']],
    ['d05', ['皮疹', '疹子', '痒', '过敏', '皮肤', '红点', '荨麻疹', '痘痘', '脱发', '皮炎']],
    ['d06', ['眼睛', '视力', '眼痛', '白内障']],
    ['d07', ['耳朵', '耳鸣', '鼻塞', '流鼻血', '鼻炎', '中耳炎']],
    ['d09', ['牙', '口腔', '牙龈', '龋齿']],
    ['d08', ['骨', '关节', '扭伤', '骨折', '腰疼', '腰痛', '膝盖', '颈椎', '落枕']],
    ['d10', ['失眠', '焦虑', '抑郁', '情绪', '心理', '睡不着']],
    ['d02', ['外伤', '伤口', '阑尾', '结石', '肛', '甲状腺', '疝']],
    ['d01', ['肚子', '腹泻', '拉肚子', '恶心', '呕吐', '发烧', '发热', '咳嗽', '感冒', '头晕', '头痛', '胸', '心慌', '血压', '胃']]
  ]
  for (const [id, words] of pairs) {
    if (has(text, words)) return id
  }
  return 'd01'
}

function deptNameOf(db: Db, id: string): string {
  return db.select().from(departments).where(eq(departments.id, id)).get()?.name ?? '内科'
}

function buildSummaryCard(db: Db, t: NonNullable<RuleState['triage']>): AgentCard {
  const redSignals = ['高烧超过 39°C', '呼吸困难或胸闷', '意识不清或晕倒过']
  let level: TriageLevel = 'green'
  if (redSignals.some((s) => (t.accompany || '').includes(s)) || has(t.symptom, ['呼吸困难', '胸痛', '晕倒', '抽搐', '大出血', '意识'])) level = 'red'
  else if (['3—7 天', '超过一周', '反反复复'].includes(t.duration) || (t.accompany || '').includes('疼得厉害')) level = 'yellow'
  const levelMeta = {
    red: { label: '建议立即就医（急诊）', advice: '请立即前往急诊或拨打 120。宁可白跑一趟，也不要赌。' },
    yellow: { label: '建议 24 小时内就诊', advice: '建议尽快到门诊就诊，带上这份摘要，就诊时出示给医生。' },
    green: { label: '可先居家观察', advice: '多休息、多喝水，密切观察；若症状加重或出现发热不退、呼吸困难等，请及时就医。' }
  }[level]
  const deptName = deptNameOf(db, t.deptId)
  return {
    type: 'visit_summary',
    data: {
      title: `${deptName} · 就诊摘要`,
      symptoms: t.symptom,
      duration: t.duration,
      meds: t.meds,
      accompanying: t.accompany,
      level: { key: level, ...levelMeta },
      dept: { id: t.deptId, name: deptName },
      notesForDoctor: [],
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
    }
  }
}

export function ruleRespond(db: Db, rawText: string, state: RuleState): RuleOutcome {
  const text = String(rawText || '').trim().toLowerCase()
  const raw = String(rawText || '').trim()

  // ---------- 分诊进行中 ----------
  if (state.phase === 'triage' && state.triage) {
    const t = { ...state.triage }
    if (t.step === 0) {
      t.duration = raw
      t.step = 1
      return {
        text: '记下了。再问一下：这几天有没有自己吃过药？',
        cards: [],
        suggestions: ['没有吃药', '吃过感冒类药', '吃过退烧/止痛药', '记不清了'],
        state: { phase: 'triage', triage: t }
      }
    }
    if (t.step === 1) {
      t.meds = raw
      t.step = 2
      return {
        text: '好的。最后确认一下，有没有下面这些情况？',
        cards: [],
        suggestions: ['高烧超过 39°C', '呼吸困难或胸闷', '疼得厉害 / 持续加重', '意识不清或晕倒过', '以上都没有'],
        state: { phase: 'triage', triage: t }
      }
    }
    t.accompany = raw
    const card = buildSummaryCard(db, t)
    const nextText =
      card.type === 'visit_summary' && card.data.level.key === 'red'
        ? '你的情况里有一些需要尽快排除的危险信号，建议立即去急诊。'
        : '整理好啦。去医院的路上或排队时，可以先想想要和医生说的重点。'
    return {
      text: nextText,
      cards: [card],
      suggestions: card.type === 'visit_summary' && card.data.level.key !== 'red' ? ['帮我预约挂号', '查询医生排班'] : ['拨打 120 前先保持镇定'],
      state: { phase: 'idle', triage: t }
    }
  }

  // ---------- 蛇咬伤流程 ----------
  if (state.phase === 'snake') {
    const step = Number((state as { snakeStep?: number }).snakeStep ?? 0)
    if (step === 0) {
      return {
        text: '好的 👌 接下来告诉我：在哪里被咬的？大概几点？',
        cards: [],
        suggestions: ['小区 / 公园', '野外 / 山上', '家里 / 室内'],
        state: { phase: 'snake', snakeStep: 1 }
      }
    }
    if (step === 1) {
      return {
        text: '记下了。最后一个问题：那条蛇长什么样？（没看清也没关系）',
        cards: [],
        suggestions: ['头是三角形的', '头是椭圆形的', '有花纹 / 颜色鲜艳', '没看清'],
        state: { phase: 'snake', snakeStep: 2 }
      }
    }
    const guide = EMERGENCY_GUIDES[0]
    return {
      text: '信息整理好了 ✅ 请立刻带着下面的指引就医，或先拨打 120。等待就医时保持安静、少活动，摘掉戒指手镯等束缚物。',
      cards: [
        {
          type: 'emergency',
          topic: 'snake',
          title: guide.title,
          urgency: guide.urgency,
          hotline: '120',
          steps: guide.steps,
          donts: guide.donts,
          resources: guide.resources
        }
      ],
      suggestions: [],
      state: { phase: 'idle' }
    }
  }

  // ---------- 空闲态意图 ----------
  // 1. 蛇咬伤 → 进入流程
  if (text.includes('蛇')) {
    const guide = EMERGENCY_GUIDES[0]
    return {
      text: '⚠️ 先别慌，涅缇诺马上陪你处理。请先照着下面的指引做，然后回答我几个问题，我把信息整理好交给医生。',
      cards: [
        {
          type: 'emergency',
          topic: 'snake',
          title: guide.title,
          urgency: guide.urgency,
          hotline: '120',
          steps: guide.steps,
          donts: guide.donts,
          resources: guide.resources
        }
      ],
      suggestions: ['小区 / 公园', '野外 / 山上', '家里 / 室内'],
      state: { phase: 'snake', snakeStep: 0 }
    }
  }

  // 2. 症状 → 分诊
  const symptomWords = ['疼', '痛', '发烧', '发热', '感冒', '咳嗽', '流鼻涕', '鼻塞', '头晕', '头痛', '腹泻', '拉肚子', '肚子', '呕吐', '恶心', '皮疹', '痒', '无力', '没劲', '肿', '心慌', '不舒服', '难受', '生病', '症状', '烫伤', '扭伤', '出血', '被咬']
  if (has(text, symptomWords) && !text.includes('帮助')) {
    const deptId = detectDept(text)
    return {
      text: `收到，我记下了：「${raw}」。别担心，我先陪你理一理，等会儿会生成一张就诊摘要。\n\n先告诉我：这个情况持续多久了？`,
      cards: [],
      suggestions: ['今天刚开始', '1—3 天', '3—7 天', '超过一周', '反反复复'],
      state: { phase: 'triage', triage: { step: 0, symptom: raw, duration: '', meds: '', accompany: '', deptId } }
    }
  }

  // 3. 节假日
  if (has(text, ['节假日', '放假', '假期', '国庆', '春节', '元旦', '清明', '劳动节', '端午', '中秋'])) {
    const holidays = listHolidays(db)
    const first = holidays[0]
    return {
      text: first
        ? `最近的节假日是「${first.name}」（${first.period}）。一般来说：急诊科、发热门诊节假日 24 小时开放；普通门诊大部分停诊。`
        : '暂时没有节假日排班数据。',
      cards: first ? [{ type: 'holiday', holidays: holidays.slice(0, 2), rule: '节假日期间急诊科、发热门诊 24 小时开放；普通门诊大部分科室停诊，恢复时间见院内公告。' }] : [],
      suggestions: ['查看医院公告', '我要预约挂号'],
      state: { phase: 'idle' }
    }
  }

  // 4. 公告
  if (has(text, ['公告', '通知', '装修', '停诊', '义诊', '搬迁', '启用'])) {
    const h = listHospitals(db).find((x) => text.includes(x.name) || text.includes(x.shortName))
    const items = hospitalAnnouncements(db, h?.id)
    return {
      text: h ? `这是「${h.name}」最近的公告 👇` : '这是各院最近的公告 👇',
      cards: items.length ? [{ type: 'announcements', items: items.slice(0, 4) }] : [],
      suggestions: ['查看节假日排班', '我要预约挂号'],
      state: { phase: 'idle' }
    }
  }

  // 5. 排班 / 医生
  if (has(text, ['排班', '出诊', '坐诊', '值班', '几点上班', '门诊时间', '有号', '号源'])) {
    const docHits = listDoctors(db).filter((d) => text.includes(d.name))
    if (docHits.length > 0) {
      const d = docHits[0]
      const win = doctorWindow(db, d.id, 7)
      return {
        text: `找到啦，「${d.hospitalName}」${d.deptName} ${d.name} ${d.title} 的近期出诊安排 👇`,
        cards: [{ type: 'doctors', items: [{ ...d, available: win.available, remaining: win.remaining, reason: win.reason, window: win.window }] }],
        suggestions: ['帮我预约挂号'],
        state: { phase: 'idle' }
      }
    }
    const h = listHospitals(db).find((x) => text.includes(x.name) || text.includes(x.shortName))
    if (h) {
      const date = toDateKey(new Date())
      const items = doctorsForDay(db, h.id, undefined, date, undefined).filter((x) => x.available).slice(0, 6)
      return {
        text: items.length ? `今天（${date}）「${h.name}」可约的医生 👇` : `今天「${h.name}」暂无可约医生，可以换个日期。`,
        cards: items.length ? [{ type: 'doctors', items, note: `今天 ${date}` }] : [],
        suggestions: ['查询明天医生排班', '查看节假日排班'],
        state: { phase: 'idle' }
      }
    }
    const deptId = detectDept(text)
    const deptName = deptNameOf(db, deptId)
    return {
      text: `想查哪家医院、哪位医生的排班呢？可以直接说，比如「市一医院 明天 有号吗」。`,
      cards: [],
      suggestions: ['市一医院今天可约医生', '滨大附院内科排班', '青禾儿童医院儿科有号吗'],
      state: { phase: 'idle' }
    }
  }

  // 6. 挂号导航
  if (has(text, ['挂号', '预约']) && !text.includes('取消')) {
    const deptId = detectDept(text)
    const deptName = deptNameOf(db, deptId)
    const h = listHospitals(db).find((x) => text.includes(x.shortName) || text.includes(x.name))
    return {
      text: h
        ? `好的，这就带你去「${h.name}」${h.booking === 'internal' ? '挂号' : '（该院需跳转官方平台，站内暂不支持挂号）'}。`
        : '到挂号页选择医院、科室、医生和时间即可完成预约。',
      cards: [
        {
          type: 'links',
          items: h
            ? h.booking === 'internal'
              ? [
                  { label: `去「${h.shortName}」预约挂号`, to: `/appointment?hospital=${h.id}` },
                  { label: '查看该院公告', to: `/appointment?hospital=${h.id}&tab=announce` }
                ]
              : [{ label: `查看「${h.shortName}」信息`, to: `/appointment?hospital=${h.id}` }]
            : [
                { label: '去预约挂号页', to: deptId !== 'd01' ? `/appointment?dept=${deptId}` : '/appointment', hint: deptId !== 'd01' ? `已按「${deptName}」帮你带上筛选` : undefined },
                { label: '去 AI 咨询', to: '/chat' }
              ]
        }
      ],
      suggestions: [],
      state: { phase: 'idle' }
    }
  }

  // 7. 医院
  if (has(text, ['医院', '附近', '推荐', '哪家'])) {
    const list = listHospitals(db, text).filter((x) => x.booking === 'internal').slice(0, 3)
    return {
      text: list.length ? '附近这几家医院已经接入站内挂号 👇（按距离排序）' : '可以直接到挂号页查看全部接入医院。',
      cards: list.length ? [{ type: 'hospitals', items: list }] : [{ type: 'links', items: [{ label: '去预约挂号页', to: '/appointment' }] }],
      suggestions: ['查看医院公告', '我要预约挂号'],
      state: { phase: 'idle' }
    }
  }

  // 8. 心理陪伴
  if (has(text, ['焦虑', '抑郁', '心情', '难过', 'emo', '想哭', '压力', '孤独', '崩溃', '情绪', '低落', '睡不着', '烦', '聊聊', '倾诉'])) {
    return {
      text: '我在这里，慢慢说。情绪的起伏很正常，就像记忆金属也会被弯折——但弯折不等于坏掉。\n可以先做一份「心情晴雨表」（4 个小问题，凭第一感觉选就好），或者直接和我说说发生了什么。',
      cards: [{ type: 'mood_quiz', questions: MOOD_QUESTIONS }],
      suggestions: ['开始「心情晴雨表」问卷', '就随便聊聊'],
      state: { phase: 'idle' }
    }
  }

  // 9. 用药叮嘱
  if (has(text, ['吃药', '用药', '服药']) && !has(text, symptomWords)) {
    return {
      text: '关于自行用药，涅缇诺有几句叮嘱：\n1. 不要凭感觉叠加同类药，注意成分重复（很多感冒药都含对乙酰氨基酚）；\n2. 儿童用药一定按体重算剂量，成人药不要减半给孩子吃；\n3. 就诊时带上吃过的药盒，把药名和剂量告诉医生。',
      cards: [],
      suggestions: ['说说我的症状', '我要预约挂号'],
      state: { phase: 'idle' }
    }
  }

  // 10. 问候 / 感谢
  if (has(text, ['你好', '您好', 'hi', 'hello', '嗨', '哈喽', '在吗'])) {
    return {
      text: `你好呀，我是涅缇诺 ☁️\n无论在陌生的城市、慌张的深夜，还是不知道怎么挂号的时候，都可以找我：查排班、看公告、整理就诊摘要、陪你聊聊心情。`,
      cards: [],
      suggestions: ['医院节假日排班', '附近有什么医院', '说说我的症状', '心情不太好'],
      state: { phase: 'idle' }
    }
  }
  if (has(text, ['谢谢', '感谢', '辛苦'])) {
    return {
      text: '不客气 😊 能帮上忙就最好啦。无论什么时候，我都在这里。',
      cards: [],
      suggestions: ['查看节假日排班', '我要预约挂号'],
      state: { phase: 'idle' }
    }
  }
  if (has(text, ['帮助', '能做什么', '你会什么', '功能', 'help'])) {
    return {
      text: '我能帮你做这些事 👇\n· 快速咨询：节假日排班、医院公告\n· 智能导航：带你去挂号页面、科室、医生\n· 初步分诊：整理症状与用药，生成就诊摘要\n· 心理陪伴：心情晴雨表，或随便聊聊\n· 紧急处置：蛇咬伤等紧急情况的应对指引',
      cards: [],
      suggestions: ['医院节假日排班', '查看医院公告', '说说我的症状', '心情不太好', '蛇咬伤急救'],
      state: { phase: 'idle' }
    }
  }

  // 11. 兜底
  return {
    text: '这个问题我还在学习中 🙈 不过下面这些是我最拿手的，要不要试试看？（接入 LLM 后我还能回答更多）',
    cards: [],
    suggestions: ['医院节假日排班', '查看医院公告', '我要预约挂号', '说说我的症状', '心情不太好'],
    state: { phase: 'idle' }
  }
}
