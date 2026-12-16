import { queryOptions, type QueryClient } from '@tanstack/react-query'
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

/**
 * 관심 분야를 바꾼 직후에 부른다.
 * 무효화만 하면 홈이 이전 분야 카드를 먼저 보여 주고 몇 초 뒤에 바뀌어서,
 * 캐시를 지워 홈이 스켈레톤으로 새 카드를 기다리게 하고 요청은 바로 시작해 둔다.
 */
export function refreshTodayIdeas(client: QueryClient) {
  client.removeQueries({ queryKey: ideaKeys.today() })
  void client.prefetchQuery(todayIdeasQueryOptions())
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
