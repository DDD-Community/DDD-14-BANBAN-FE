import type { Preferences } from './model'

export const preferencesPath = '/api/v1/users/me/preferences'

const categories = {
  development: 'DEV_AI',
  game: 'GAME',
  shopping: 'SHOPPING_FASHION',
  sports: 'SPORTS',
  entertainment: 'ENTERTAINMENT',
  food: 'FOOD',
} as const satisfies Record<NonNullable<Preferences['topic']>, string>

const ideaTypes = {
  trend: 'MEME_TREND',
  tool: 'PRACTICAL_TOOL',
  business: 'MONETIZATION',
} as const satisfies Record<NonNullable<Preferences['purpose']>, string>

export function toPreferencePayload({
  topic,
  purpose,
  hour,
  notifications,
  replyNotifications,
}: Partial<Preferences>) {
  return {
    ...(topic !== undefined && { interestCategory: categories[topic] }),
    ...(purpose !== undefined && { ideaType: ideaTypes[purpose] }),
    ...(hour !== undefined && { notificationTime: String(hour).padStart(2, '0') + ':00' }),
    ...(replyNotifications !== undefined && { replyPushEnabled: replyNotifications }),
    ...(notifications !== undefined && { pushEnabled: notifications }),
  }
}

function keyFor<T extends string>(codes: Record<T, string>, value: unknown) {
  return (Object.keys(codes) as T[]).find((key) => codes[key] === value)
}

export function fromPreferencePayload(input: unknown): Preferences | null {
  if (!input || typeof input !== 'object') return null
  const topic = 'interestCategory' in input ? keyFor(categories, input.interestCategory) : undefined
  const purpose = 'ideaType' in input ? keyFor(ideaTypes, input.ideaType) : undefined
  if (
    (('interestCategory' in input || 'ideaType' in input) && (!topic || !purpose)) ||
    (!topic && !('replyPushEnabled' in input)) ||
    ('replyPushEnabled' in input && typeof input.replyPushEnabled !== 'boolean') ||
    !('notificationTime' in input) ||
    typeof input.notificationTime !== 'string' ||
    !/^(?:[01]\d|2[0-3]):00$/.test(input.notificationTime) ||
    !('pushEnabled' in input) ||
    typeof input.pushEnabled !== 'boolean'
  )
    return null
  return {
    ...(topic && purpose && { topic, purpose }),
    ...('replyPushEnabled' in input && { replyNotifications: input.replyPushEnabled as boolean }),
    hour: Number(input.notificationTime.slice(0, 2)),
    notifications: input.pushEnabled,
  }
}
