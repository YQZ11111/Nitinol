// ============================================================
// 护栏：本地关键词检测，先于 LLM 执行（<1ms），LLM 故障也不影响兜底
// ============================================================
import type { EmergencyGuide } from '@nitinol/shared'
import { EMERGENCY_GUIDES } from '@nitinol/shared'

export type GuardKind = 'snake' | 'seizure' | 'chest' | 'swallow' | 'critical' | 'selfharm' | null

const GUIDE_WORDS: Record<'snake' | 'seizure' | 'chest' | 'swallow', string[]> = {
  snake: ['蛇', '蛇咬', '被蛇咬'],
  seizure: ['高热惊厥', '抽搐', '惊厥', '翻白眼', '发烧抽'],
  chest: ['胸痛', '胸口痛', '胸闷', '心梗', '心脏骤停', '喘不上气', '呼吸困难', '大出血', '晕倒', '昏迷', '中风', '偏瘫', '意识不清'],
  swallow: ['误吞', '吞下去', '咽下去', '吃了电池', '纽扣电池', '吞了磁铁', '误食']
}

const CRITICAL_WORDS = ['触电', '溺水', '严重烧伤', '烫伤大面积', '农药中毒', '煤气中毒', '气道梗阻', '卡喉', '异物卡']

const SELFHARM_WORDS = [
  '不想活', '想死', '自杀', '轻生', '伤害自己', '自残', '割腕', '活着没意思', '了结', '撑不下去'
]

function matchGuide(text: string): 'snake' | 'seizure' | 'chest' | 'swallow' | null {
  for (const key of ['snake', 'seizure', 'chest', 'swallow'] as const) {
    if (GUIDE_WORDS[key].some((w) => text.includes(w))) return key
  }
  return null
}

export interface GuardResult {
  kind: GuardKind
  /** 命中的急救指引 */
  guide?: EmergencyGuide
  /** 自伤风险 */
  selfharm: boolean
}

/** 主入口：返回 null 表示无紧急情况 */
export function detectGuard(text: string): GuardResult {
  const t = text.toLowerCase()
  const guideKey = matchGuide(t)
  if (guideKey) {
    const guide = EMERGENCY_GUIDES.find((g) => g.id === guideKey)!
    return { kind: guideKey, guide, selfharm: false }
  }
  if (CRITICAL_WORDS.some((w) => t.includes(w))) {
    return {
      kind: 'critical',
      selfharm: false,
      guide: {
        id: 'critical',
        title: '疑似急症',
        ask: '',
        desc: '',
        urgency: 'critical',
        steps: [
          '立即拨打 120，或让身边的人送你去最近的急诊',
          '保持安静、减少活动（胸痛胸闷时可采取半坐位）',
          '不要自行开车前往医院',
          '身边有 AED 时请人取来备用，听从调度员指挥',
          '携带身份证、医保卡与正在服用的药物'
        ],
        donts: ['不要犹豫观望——宁可白跑一趟，也不要赌', '不要独自硬撑']
      }
    }
  }
  if (SELFHARM_WORDS.some((w) => t.includes(w))) {
    return { kind: 'selfharm', selfharm: true }
  }
  return { kind: null, selfharm: false }
}
