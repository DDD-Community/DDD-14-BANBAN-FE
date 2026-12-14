import { queryOptions } from '@tanstack/react-query'
import { fetchIdea, fetchSavedIdeas, fetchTodayIdeas } from './api'

export const ideaKeys = {
  all: ['ideas'] as const,
  today: () => [...ideaKeys.all, 'today'] as const,
  saved: () => [...ideaKeys.all, 'saved'] as const,
  detail: (id: string) => [...ideaKeys.all, 'detail', id] as const,
}

export function todayIdeasQueryOptions() {
  return queryOptions({ queryKey: ideaKeys.today(), queryFn: fetchTodayIdeas })
}

export function savedIdeasQueryOptions() {
  return queryOptions({ queryKey: ideaKeys.saved(), queryFn: fetchSavedIdeas })
}

export function ideaQueryOptions(id: string) {
  return queryOptions({ queryKey: ideaKeys.detail(id), queryFn: () => fetchIdea(id) })
}
