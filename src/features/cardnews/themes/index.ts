import type { Category } from '@/shared/lib/category'
import { devAiTheme } from './devAi'
import { entertainmentTheme } from './entertainment'
import { foodTheme } from './food'
import { sportsTheme } from './sports'
import type { CardNewsTheme } from './types'

export const cardNewsThemes: Record<Category, CardNewsTheme> = {
  'dev-ai': devAiTheme,
  food: foodTheme,
  entertainment: entertainmentTheme,
  sports: sportsTheme,
}
