import { expect, it } from 'vitest'
import { nextDeliveryDate, changeMessage } from './settings-copy'
import type { Preferences } from './model'

it('연말과 윤년에도 다음 날의 날짜와 요일을 표시한다', () => {
  expect(nextDeliveryDate(new Date(2026, 11, 31, 23, 59))).toBe('1월 1일(금)')
  expect(nextDeliveryDate(new Date(2024, 1, 28))).toBe('2월 29일(목)')
})
it('선택한 분야와 시간에 맞춘 저장 확인을 표시한다', () => {
  const preferences: Preferences = { topic: 'food', purpose: 'tool', hour: 0, notifications: false }
  expect(changeMessage('topic', preferences)).toBe('관심 분야를 음식으로 변경했어요')
  expect(changeMessage('topic', { ...preferences, topic: 'development' })).toBe(
    '관심 분야를 개발 · AI 도구로 변경했어요',
  )
  expect(changeMessage('purpose', preferences)).toBe('관심 유형을 실용적인 툴로 변경했어요')
  expect(changeMessage('hour', preferences)).toBe('알림 시간을 오전 12시로 변경했어요')
})
