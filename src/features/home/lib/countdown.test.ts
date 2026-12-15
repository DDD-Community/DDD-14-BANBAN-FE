import { describe, expect, it } from 'vitest'
import { formatKoreanDate, formatRemaining } from './countdown'

describe('formatRemaining', () => {
  it.each([
    [0, '00:00:00'],
    [999, '00:00:00'],
    [59_000, '00:00:59'],
    [60_000, '00:01:00'],
    [(23 * 3600 + 12 * 60 + 40) * 1000, '23:12:40'],
    [25 * 3600 * 1000, '25:00:00'],
  ])('%i ms → %s', (ms, expected) => {
    expect(formatRemaining(ms)).toBe(expected)
  })

  it('이미 지난 시각이면 0으로 보여 준다', () => {
    expect(formatRemaining(-5_000)).toBe('00:00:00')
  })
})

describe('formatKoreanDate', () => {
  it('피그마 표기(11월 24일 화요일)로 바꾼다', () => {
    expect(formatKoreanDate('2026-11-24')).toBe('11월 24일 화요일')
  })
})
