// ============================================================
// 涅缇诺 · 共享常量（科室目录 / 时段 / 急救指引 / 热线）
// ============================================================
import type { Department, EmergencyResource, MoodQuestion } from './types'

export const BRAND = {
  name: '涅缇诺',
  latin: 'Nitinol',
  tagline: '医疗智能助理',
  story:
    '取名自记忆金属「镍钛诺 Ni-Ti-Nol」——无论被弯折多少次，总能恢复原状。',
  city: '滨江市'
} as const

export const HOTLINES = {
  emergency: '120',
  mentalHealth: '12356'
} as const

export const DEPT_CATALOG: Department[] = [
  { id: 'd01', name: '内科', icon: 'stethoscope', note: '呼吸 / 消化 / 心血管 / 神经' },
  { id: 'd02', name: '外科', icon: 'scissors', note: '普外 / 肝胆 / 泌尿' },
  { id: 'd03', name: '儿科', icon: 'baby', note: '儿内 / 儿保 / 新生儿' },
  { id: 'd04', name: '妇产科', icon: 'heart', note: '妇科 / 产科 / 计划生育' },
  { id: 'd05', name: '皮肤科', icon: 'hand', note: '湿疹 / 过敏 / 真菌' },
  { id: 'd06', name: '眼科', icon: 'eye', note: '近视 / 白内障 / 干眼' },
  { id: 'd07', name: '耳鼻喉科', icon: 'ear', note: '咽喉 / 鼻炎 / 中耳炎' },
  { id: 'd08', name: '骨科', icon: 'bone', note: '创伤 / 关节 / 脊柱' },
  { id: 'd09', name: '口腔科', icon: 'smile', note: '牙体 / 正畸 / 种植' },
  { id: 'd10', name: '精神心理科', icon: 'brain', note: '焦虑 / 抑郁 / 睡眠' },
  { id: 'd11', name: '急诊科', icon: 'ambulance', note: '24 小时开放，无需预约' }
]

export const EMERGENCY_DEPT_ID = 'd11'
export const MENTAL_HEALTH_DEPT_ID = 'd10'

export const deptById = (id: string) => DEPT_CATALOG.find((d) => d.id === id)

// ---------- 时段 ----------
export interface SlotDef {
  key: 'am' | 'pm'
  label: string
  short: string
  time: string
  startHour: number
  startMinute: number
  capacity: number
}

export const SLOTS: Record<'am' | 'pm', SlotDef> = {
  am: { key: 'am', label: '上午', short: '上午', time: '8:00 — 11:30', startHour: 8, startMinute: 0, capacity: 12 },
  pm: { key: 'pm', label: '下午', short: '下午', time: '13:30 — 17:00', startHour: 13, startMinute: 30, capacity: 10 }
}

export const slotLabel = (slot: 'am' | 'pm') => `${SLOTS[slot].label} ${SLOTS[slot].time}`

/** 每位患者平均问诊分钟数（用于估算叫号时间） */
export const MINUTES_PER_PATIENT = 8
/** 可预约的天数窗口（含今天） */
export const BOOKING_WINDOW_DAYS = 14

// ---------- 关系 / 记录类型 ----------
export const RELATIONS = ['本人', '配偶', '父亲', '母亲', '子女', '祖父母', '其他亲属', '朋友'] as const
export const RECORD_TYPES = ['门诊记录', '检查报告', '住院记录', '用药记录', '其他'] as const
export const RECORD_SOURCE_LABEL: Record<string, string> = {
  ai: 'AI 摘要',
  user: '手动添加',
  hospital: '医院导入'
}

// ---------- 蛇伤救治资源（演示） ----------
export const SNAKE_EXPERTS: EmergencyResource[] = [
  { name: '滨江市蛇伤救治中心', phone: '0571-8812-0110', note: '备有各类抗蛇毒血清 · 24 小时', tag: '首选' },
  { name: '滨江市急救中心', phone: '120', note: '全城救护车调度 · 24 小时', tag: '紧急' },
  { name: '省蛇类研究所咨询台', phone: '0571-8899-7741', note: '工作日 9:00—17:00 蛇种辨认与血清指引', tag: '咨询' }
]

// ---------- 急救指引 ----------
export interface EmergencyGuide {
  id: string
  title: string
  /** 用于触发的提问示例 */
  ask: string
  desc: string
  urgency: 'critical' | 'urgent'
  steps: string[]
  donts: string[]
  resources?: EmergencyResource[]
}

export const EMERGENCY_GUIDES: EmergencyGuide[] = [
  {
    id: 'snake',
    title: '蛇咬伤',
    ask: '我被蛇咬了怎么办',
    desc: '先远离、制动、记住外形；立即去备有抗蛇毒血清的医院',
    urgency: 'critical',
    steps: [
      '立刻远离蛇，不要试图追赶、捕捉或打蛇',
      '保持安静、尽量不动，让被咬的肢体保持在低于心脏的位置',
      '摘掉戒指、手镯、手表等束缚物，松开过紧的衣袖',
      '记住蛇的外形与颜色；条件允许时在安全距离拍一张照片',
      '立即拨打 120，或前往备有抗蛇毒血清的医院'
    ],
    donts: ['不要奔跑或剧烈活动', '不要用嘴吸伤口', '不要切开伤口', '不要冰敷', '不要饮酒', '不要用绳子、止血带紧紧捆扎'],
    resources: SNAKE_EXPERTS
  },
  {
    id: 'seizure',
    title: '高热惊厥',
    ask: '孩子发高烧抽搐怎么办',
    desc: '侧卧、计时、远离硬物；超过 5 分钟立即拨打 120',
    urgency: 'urgent',
    steps: [
      '把孩子移到平坦的地面，远离桌角、楼梯等危险处',
      '让孩子侧卧、头偏向一侧，解开衣领，保持呼吸道通畅',
      '记下抽搐开始的时间——多数会在 1—3 分钟内自行停止',
      '抽搐停止后再测量体温、按说明书使用退热药',
      '首次发作、持续超过 5 分钟、或发作后仍意识不清：立即拨打 120'
    ],
    donts: ['不要强行按压孩子的肢体', '不要往嘴里塞任何东西', '不要在抽搐时喂水、喂药']
  },
  {
    id: 'chest',
    title: '胸痛胸闷',
    ask: '突然胸痛胸闷怎么办',
    desc: '停止活动、半坐位、立即拨打 120，不要自己开车',
    urgency: 'critical',
    steps: [
      '立刻停止一切活动，半坐位或躺着休息',
      '立即拨打 120，说清「胸痛」和所在位置',
      '身边有 AED（自动体外除颤器）时请人取来，听从调度员指挥',
      '既往有冠心病且医生开过硝酸甘油的，可按医嘱舌下含服',
      '保持电话畅通，提前开门方便急救人员进入'
    ],
    donts: ['不要自己开车去医院', '不要独自步行、爬楼前往', '不要犹豫观望——宁可白跑一趟，也不要赌']
  },
  {
    id: 'swallow',
    title: '儿童误吞',
    ask: '孩子误吞了小东西怎么办',
    desc: '先确认吞了什么：纽扣电池、磁铁、尖锐物必须立即急诊',
    urgency: 'urgent',
    steps: [
      '先确认吞了什么、大概多大、什么时间——这决定处理方式',
      '保持冷静，不要让孩子跑跳',
      '纽扣电池、磁铁、尖锐物（针、鱼刺、玻璃）：立即去急诊',
      '出现呼吸困难、流口水、拒食、哭闹不止、呕吐：立即拨打 120',
      '无不适的小圆钝物体（如小珠子）：多数 1—3 天随大便排出，观察大便并就诊确认'
    ],
    donts: ['不要催吐', '不要强行喂水、喂饭、喂醋', '不要用手指抠喉咙']
  }
]

export const emergencyGuideById = (id: string) => EMERGENCY_GUIDES.find((g) => g.id === id)

// ---------- 心情晴雨表（4 题 × 0—3 分） ----------
const FREQ = [
  { label: '几乎每天都会', score: 3 },
  { label: '超过一半的日子', score: 2 },
  { label: '偶尔会这样', score: 1 },
  { label: '基本没有影响', score: 0 }
]

export const MOOD_QUESTIONS: MoodQuestion[] = [
  { id: 'm1', text: '最近两周，做平时喜欢的事情（追剧、散步、和朋友聊天），还有兴趣吗？', options: FREQ },
  { id: 'm2', text: '最近两周，会不会觉得情绪低落、沮丧，或者心里空空的？', options: FREQ },
  { id: 'm3', text: '最近两周，会不会容易紧张、焦虑，或者静不下来？', options: FREQ },
  {
    id: 'm4',
    text: '最近睡眠和胃口怎么样？',
    options: [
      { label: '睡不好也吃不下', score: 3 },
      { label: '都不太好', score: 2 },
      { label: '一般般', score: 1 },
      { label: '睡得香吃得下', score: 0 }
    ]
  }
]

export const MOOD_LEVEL_META: Record<
  'sunny' | 'cloudy' | 'rainy',
  { name: string; headline: string; advice: string[] }
> = {
  sunny: {
    name: '晴',
    headline: '最近的状态还挺不错',
    advice: ['保持现在的节奏，规律作息', '每天晒 15 分钟太阳', '偶尔运动，都是在给情绪充电']
  },
  cloudy: {
    name: '多云',
    headline: '听起来最近有些波动和疲惫',
    advice: ['睡前一小时放下手机，给大脑留点安静', '白天晒 15 分钟太阳', '把烦恼写下来，写出来会轻一点', '找一位信任的人聊聊']
  },
  rainy: {
    name: '有雨',
    headline: '最近你可能承受了不少',
    advice: [
      '与精神心理科医生聊聊（站内就能挂号）',
      '需要倾诉时，拨打全国心理援助热线 12356（24 小时）',
      '告诉一位你信任的人，让 TA 陪着你'
    ]
  }
}

export function scoreMood(answers: { questionId: string; score: number }[]): { score: number; level: 'sunny' | 'cloudy' | 'rainy' } {
  const score = answers.reduce((s, a) => s + a.score, 0)
  const level = score <= 3 ? 'sunny' : score <= 8 ? 'cloudy' : 'rainy'
  return { score, level }
}
