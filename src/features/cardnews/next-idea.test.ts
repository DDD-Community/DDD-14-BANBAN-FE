import { describe, expect, it } from 'vitest'
import { nextIdeaAt } from './next-idea'

describe('nextIdeaAt', () => {
  it.each([
    // [지금(UTC), 받는 시간, 다음 시각(UTC)]
    ['2026-12-16T03:00:00Z', '21:00', '2026-12-16T12:00:00.000Z'], // 12:00 → 오늘 21:00
    ['2026-12-16T13:00:00Z', '21:00', '2026-12-17T12:00:00.000Z'], // 22:00 → 내일 21:00
    ['2026-12-16T12:00:00Z', '21:00', '2026-12-17T12:00:00.000Z'], // 딱 21:00 → 내일
    ['2026-12-15T16:30:00Z', '09:00', '2026-12-16T00:00:00.000Z'], // 01:30 → 오늘 09:00
    ['2026-12-16T14:59:59Z', '00:00', '2026-12-16T15:00:00.000Z'], // 23:59:59 → 자정
  ])('%s, %s → %s (한국 시간 기준)', (now, time, expected) => {
    expect(nextIdeaAt(time, new Date(now))).toBe(expected)
  })

  it('형식이 맞지 않으면 null', () => {
    expect(nextIdeaAt('9:00')).toBeNull()
    expect(nextIdeaAt('24:00')).toBeNull()
  })
})
