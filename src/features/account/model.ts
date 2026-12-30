export const topics = {
  development: '개발 · AI 도구',
  game: '게임',
  shopping: '쇼핑 · 패션',
  sports: '스포츠',
  entertainment: '연예',
  food: '음식',
} as const
export const purposes = {
  trend: '밈 · 트렌드 프로젝트',
  tool: '실용적인 툴',
  business: '수익화 아이디어',
} as const
export type Provider = 'kakao' | 'apple'
export type Preferences = {
  topic?: keyof typeof topics
  purpose?: keyof typeof purposes
  replyNotifications?: boolean
  hour: number
  notifications: boolean
}
export type OnboardingPreferences = Pick<Preferences, 'hour' | 'notifications'> &
  Partial<Pick<Preferences, 'topic' | 'purpose'>>
export type Account = {
  provider: Provider
  preferences: Preferences | null
  showNotificationPrompt?: true
}
export type Session = Account | null
export function isPreferences(input: unknown): input is Preferences {
  if (!input || typeof input !== 'object') return false
  return (
    'topic' in input &&
    typeof input.topic === 'string' &&
    Object.hasOwn(topics, input.topic) &&
    'purpose' in input &&
    typeof input.purpose === 'string' &&
    Object.hasOwn(purposes, input.purpose) &&
    'hour' in input &&
    typeof input.hour === 'number' &&
    Number.isInteger(input.hour) &&
    input.hour >= 0 &&
    input.hour <= 23 &&
    'notifications' in input &&
    typeof input.notifications === 'boolean' &&
    (!('replyNotifications' in input) || typeof input.replyNotifications === 'boolean')
  )
}
export function displayHour(hour: number) {
  return `${hour < 12 ? '오전' : '오후'} ${hour % 12 || 12}시`
}
