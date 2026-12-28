import { describe, expect, it } from 'vitest'
import { addDays, daysAgo, formatMonthDay, msUntilTomorrowInSeoul, todayInSeoul } from './date'

describe('한국 시간 날짜', () => {
  it('기기 시간대와 상관없이 한국 날짜로 본다', () => {
    // 한국 시간 12월 28일 0시 직전과 직후
    expect(todayInSeoul(new Date('2026-12-27T14:59:59Z'))).toBe('2026-12-27')
    expect(todayInSeoul(new Date('2026-12-27T15:00:00Z'))).toBe('2026-12-28')
  })

  it('해가 바뀌어도 며칠 전인지 센다', () => {
    expect(daysAgo('2026-12-31', '2026-12-31')).toBe(0)
    expect(daysAgo('2026-12-31', '2027-01-01')).toBe(1)
    expect(daysAgo('2026-12-30', '2027-01-01')).toBe(2)
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31')
  })

  it('다음 0시까지 남은 시간을 센다', () => {
    expect(msUntilTomorrowInSeoul(new Date('2026-12-27T14:59:59Z'))).toBe(1000)
    expect(msUntilTomorrowInSeoul(new Date('2026-12-27T15:00:00Z'))).toBe(24 * 60 * 60 * 1000)
  })

  it('앞의 0을 빼고 월·일로 쓴다', () => {
    expect(formatMonthDay('2027-01-02')).toBe('1월 2일')
  })
})
