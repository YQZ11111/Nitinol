// ============================================================
// 涅缇诺 · Agent 事件协议（SSE 下行）与工具元信息
// ============================================================
import type { AgentCard, ChatMessage, Proposal, ToolTrace } from './types'

export type Planner = 'llm' | 'rules'

export type AgentEvent =
  | { type: 'meta'; messageId: string; conversationId: string; planner: Planner }
  | { type: 'status'; trace: ToolTrace }
  | { type: 'trace_update'; trace: ToolTrace }
  | { type: 'reasoning_delta'; text: string }
  | { type: 'text_delta'; text: string }
  /** 清空已累积文本（LLM 中途失败降级到规则引擎时使用） */
  | { type: 'text_reset' }
  /** 写操作提案：需要用户确认后才会执行 */
  | { type: 'proposal'; proposal: Proposal }
  | { type: 'card'; card: AgentCard }
  | { type: 'suggestions'; items: string[] }
  | { type: 'done'; messageId: string; finish: 'stop' | 'cancelled' | 'error'; message?: ChatMessage }
  | { type: 'error'; message: string; retryable: boolean }

/** 工具名 → 用户可读的动作标签（用于「正在查询…」轨迹） */
export const TOOL_LABELS: Record<string, string> = {
  search_hospitals: '查找医院',
  get_hospital_details: '读取医院信息',
  list_announcements: '查看医院公告',
  get_holiday_schedule: '查询节假日排班',
  find_doctors: '查询医生排班',
  get_doctor_schedule: '查询医生出诊时间',
  list_my_appointments: '查看我的挂号',
  list_family_members: '查看家庭成员',
  search_my_records: '翻阅病历本',
  get_health_trends: '读取健康趋势',
  get_emergency_guide: '调取急救指引',
  create_visit_summary: '整理就诊摘要',
  start_mood_checkin: '准备心情晴雨表',
  propose_appointment: '准备预约',
  propose_cancel_appointment: '准备取消预约',
  propose_save_record: '准备存入病历本',
  propose_record_health: '准备记录健康数据'
}
