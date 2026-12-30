import { topics, purposes, displayHour, type Preferences } from './model'

export const editLabels = { topic: '관심 분야', purpose: '관심 유형', hour: '알림 시간' } as const
export type EditField = keyof typeof editLabels

export function isEditField(value: unknown): value is EditField {
  return typeof value === 'string' && Object.hasOwn(editLabels, value)
}

export function nextDeliveryDate(today: Date) {
  const next = new Date(today)
  next.setDate(next.getDate() + 1)
  const weekday = next.toLocaleDateString('ko-KR', { weekday: 'short' })
  return `${next.getMonth() + 1}월 ${next.getDate()}일(${weekday})`
}

export function changeMessage(field: EditField, prefs: Preferences) {
  if (field === 'hour') return `알림 시간을 ${displayHour(prefs.hour)}로 변경했어요`
  if (field === 'purpose' && prefs.purpose)
    return `관심 유형을 ${purposes[prefs.purpose]}로 변경했어요`
  if (!prefs.topic) return '설정을 변경했어요'
  const label = topics[prefs.topic]
  // 받침이 없거나 ㄹ이면 '로', 나머지 받침이면 '으로'를 쓴다.
  const finalConsonant = (label.charCodeAt(label.length - 1) - 0xac00) % 28
  return `관심 분야를 ${label}${finalConsonant === 0 || finalConsonant === 8 ? '로' : '으로'} 변경했어요`
}
