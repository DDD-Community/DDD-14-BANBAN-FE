/** 남은 시간(ms)을 'HH:MM:SS'로. 지난 시각이면 00:00:00, 24시간이 넘어도 시는 그대로 센다 */
export function formatRemaining(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':')
}

/** 'YYYY-MM-DD'를 '11월 24일 화요일'처럼. 기기 시간대와 상관없이 한국 날짜로 읽는다 */
export function formatKoreanDate(date: string) {
  return new Intl.DateTimeFormat('ko-KR', {
    month: 'long',
    day: 'numeric',
    weekday: 'long',
    timeZone: 'Asia/Seoul',
  }).format(new Date(`${date}T00:00:00+09:00`))
}

/** ISO 시각을 '12/13 7:30', '12/13 19:30'처럼. 24시간제, 시 앞 0은 붙이지 않는다(디자인 요청) */
export function formatMonthDayTime(iso: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'Asia/Seoul',
  }).formatToParts(new Date(iso))
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? ''
  return `${part('month')}/${part('day')} ${Number(part('hour'))}:${part('minute')}`
}
