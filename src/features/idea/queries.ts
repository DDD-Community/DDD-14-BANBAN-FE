import { queryOptions } from '@tanstack/react-query'
import { ApiError } from '@/shared/api/client'
import { fetchRecentIdeas } from './api'

export const ideaKeys = {
  all: ['ideas'] as const,
  recent: () => [...ideaKeys.all, 'recent'] as const,
}

/** 서버가 거절한 요청(4xx)은 다시 보내도 같으므로 바로 알린다 */
function retry(failureCount: number, error: Error) {
  if (error instanceof ApiError && error.status < 500) return false
  return failureCount < 1
}

export function recentIdeasQueryOptions() {
  return queryOptions({
    queryKey: ideaKeys.recent(),
    queryFn: ({ signal }) => fetchRecentIdeas(signal),
    retry,
  })
}
