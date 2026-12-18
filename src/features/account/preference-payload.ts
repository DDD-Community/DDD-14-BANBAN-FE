import type { Preferences } from './model'

export const preferencesPath = '/api/v1/users/me/preferences'

const categories = {
  development: 'DEV_AI',
  game: 'GAME',
  shopping: 'SHOPPING_FASHION',
  sports: 'SPORTS',
  entertainment: 'ENTERTAINMENT',
  food: 'FOOD',
} as const satisfies Record<Preferences['topic'], string>

const ideaTypes = {
  trend: 'MEME_TREND',
  tool: 'PRACTICAL_TOOL',
  business: 'MONETIZATION',
} as const satisfies Record<Preferences['purpose'], string>

export function toPreferencePayload({ topic, purpose, hour, notifications }: Partial<Preferences>) {
  return {
    ...(topic !== undefined && { interestCategory: categories[topic] }),
    ...(purpose !== undefined && { ideaType: ideaTypes[purpose] }),
    ...(hour !== undefined && { notificationTime: String(hour).padStart(2, '0') + ':00' }),
    ...(notifications !== undefined && { pushEnabled: notifications }),
  }
}

function keyFor<T extends string>(codes: Record<T, string>, value: unknown) {
  return (Object.keys(codes) as T[]).find((key) => codes[key] === value)
}

export function fromPreferencePayload(input: unknown): Preferences | null {
  if (!input || typeof input !== 'object') return null
  const topic = 'interestCategory' in input && keyFor(categories, input.interestCategory)
  const purpose = 'ideaType' in input && keyFor(ideaTypes, input.ideaType)
  if (
    !topic ||
    !purpose ||
    !('notificationTime' in input) ||
    typeof input.notificationTime !== 'string' ||
    !/^(?:[01]\d|2[0-3]):00$/.test(input.notificationTime) ||
    !('pushEnabled' in input) ||
    typeof input.pushEnabled !== 'boolean'
  )
    return null
  return {
    topic,
    purpose,
    hour: Number(input.notificationTime.slice(0, 2)),
    notifications: input.pushEnabled,
  }
}
