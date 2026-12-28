/*
 * 서버 날짜('YYYY-MM-DD')는 모두 한국 시간 기준이다.
 * 기기 시간대와 상관없이 같은 날로 보이도록 여기 있는 함수로만 계산한다.
 */
const SEOUL_OFFSET_MS = 9 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

/** 한국 시간으로 오늘 'YYYY-MM-DD' */
export function todayInSeoul(now = new Date()) {
  return new Date(now.getTime() + SEOUL_OFFSET_MS).toISOString().slice(0, 10)
}

/** date가 today보다 며칠 전인지. 같은 날이면 0 */
export function daysAgo(date: string, today = todayInSeoul()) {
  return Math.round((Date.parse(today) - Date.parse(date)) / DAY_MS)
}

/** date에서 며칠 앞뒤의 날짜 */
export function addDays(date: string, days: number) {
  return new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10)
}

/** 한국 시간으로 다음 0시까지 남은 시간(ms). 홈 목록이 바뀌는 때를 기다릴 때 쓴다 */
export function msUntilTomorrowInSeoul(now = new Date()) {
  return DAY_MS - ((now.getTime() + SEOUL_OFFSET_MS) % DAY_MS)
}

/** '2026-12-27' → '12월 27일' */
export function formatMonthDay(date: string) {
  const [, month, day] = date.split('-')
  return `${Number(month)}월 ${Number(day)}일`
}
