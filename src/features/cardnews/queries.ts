import { queryOptions } from '@tanstack/react-query'
import { ApiError } from '@/shared/api/client'
import { fetchIdea, fetchSavedIdeas, fetchTodayIdeas, IdeaNotFoundError } from './api'

export const ideaKeys = {
  all: ['ideas'] as const,
  today: () => [...ideaKeys.all, 'today'] as const,
  saved: () => [...ideaKeys.all, 'saved'] as const,
  detail: (id: string) => [...ideaKeys.all, 'detail', id] as const,
}

function retry(failureCount: number, error: Error) {
  if (error instanceof IdeaNotFoundError || (error instanceof ApiError && error.status < 500)) {
    return false
  }
  return failureCount < 1
}

export function todayIdeasQueryOptions() {
  return queryOptions({
    queryKey: ideaKeys.today(),
    queryFn: ({ client, signal }) =>
      fetchTodayIdeas(() => client.fetchQuery(savedIdeasQueryOptions()), signal),
    retry,
  })
}

export function savedIdeasQueryOptions() {
  return queryOptions({
    queryKey: ideaKeys.saved(),
    queryFn: ({ signal }) => fetchSavedIdeas(signal),
    retry,
  })
}

export function ideaQueryOptions(id: string) {
  return queryOptions({
    queryKey: ideaKeys.detail(id),
    queryFn: ({ client }) =>
      fetchIdea(id, client.getQueryData(ideaKeys.today()), () =>
        client.fetchQuery(savedIdeasQueryOptions()),
      ),
    retry,
  })
}
