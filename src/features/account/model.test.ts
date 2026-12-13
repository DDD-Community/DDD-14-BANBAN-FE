import { describe, expect, it } from 'vitest'
import { displayHour, isPreferences } from './model'
const prefs = { topic: 'game', purpose: 'tool', hour: 0, notifications: false }
describe('계정 알림 설정', () => {
  it('자정과 정오의 12시간제 표기를 구분한다', () => {
    expect(displayHour(0)).toBe('오전 12시')
    expect(displayHour(12)).toBe('오후 12시')
    expect(displayHour(23)).toBe('오후 11시')
  })
  it('허용된 선택과 정수 시각만 저장한다', () => {
    expect(isPreferences(prefs)).toBe(true)
    for (const hour of [-1, 24, 8.5, '8']) expect(isPreferences({ ...prefs, hour })).toBe(false)
    expect(isPreferences({ ...prefs, topic: 'toString' })).toBe(false)
    expect(isPreferences({ ...prefs, purpose: 'missing' })).toBe(false)
    expect(isPreferences({ ...prefs, notifications: 'false' })).toBe(false)
  })
})
