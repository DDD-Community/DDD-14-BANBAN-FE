import { queryOptions } from '@tanstack/react-query'
import { fetchTodayIdeas } from './api'

export const ideaKeys = {
  all: ['ideas'] as const,
  today: () => [...ideaKeys.all, 'today'] as const,
  saved: () => [...ideaKeys.all, 'saved'] as const,
}

export function todayIdeasQueryOptions() {
  return queryOptions({ queryKey: ideaKeys.today(), queryFn: fetchTodayIdeas })
}
