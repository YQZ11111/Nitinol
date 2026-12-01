// web 侧冒烟：验证 @nitinol/shared 在浏览器依赖解析下可用 + 前端工具函数
import { describe, expect, it } from 'vitest'
import { maskPhone, isDateKey, scoreMood, MOOD_QUESTIONS, EMERGENCY_GUIDES, slotLabel } from '@nitinol/shared'

describe('shared 包经 web 依赖解析可用', () => {
  it('日期与打码工具', () => {
    expect(maskPhone('13800138000')).toBe('138****8000')
    expect(isDateKey('2026-11-29')).toBe(true)
    expect(isDateKey('2026-02-30')).toBe(false)
  })
  it('心情计分边界', () => {
    const answers = MOOD_QUESTIONS.map((q) => ({ questionId: q.id, score: 3 }))
    expect(scoreMood(answers)).toEqual({ score: 12, level: 'rainy' })
  })
  it('急救指引数据完整（每条含步骤与禁忌）', () => {
    for (const g of EMERGENCY_GUIDES) {
      expect(g.steps.length).toBeGreaterThan(2)
      expect(g.donts.length).toBeGreaterThan(0)
    }
  })
  it('时段标签格式', () => {
    expect(slotLabel('am')).toContain('上午')
    expect(slotLabel('pm')).toContain('下午')
  })
})
