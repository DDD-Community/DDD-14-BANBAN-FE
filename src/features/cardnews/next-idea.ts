const SEOUL_OFFSET_MS = 9 * 60 * 60 * 1000
const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/

/**
 * 설정에서 고른 받는 시간('HH:MM', 한국 시간)이 다음에 돌아오는 시각.
 * 홈 '다음 아이디어까지' 카운트다운의 끝이다. 지금이 딱 그 시각이면 다음 날로 넘긴다.
 */
export function nextIdeaAt(notificationTime: string, now = new Date()): string | null {
  const match = TIME.exec(notificationTime)
  if (!match) return null
  const seoul = new Date(now.getTime() + SEOUL_OFFSET_MS)
  seoul.setUTCHours(Number(match[1]), Number(match[2]), 0, 0)
  if (seoul.getTime() - SEOUL_OFFSET_MS <= now.getTime()) seoul.setUTCDate(seoul.getUTCDate() + 1)
  return new Date(seoul.getTime() - SEOUL_OFFSET_MS).toISOString()
}
