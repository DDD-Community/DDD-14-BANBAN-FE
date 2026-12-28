import { queryOptions } from '@tanstack/react-query'
import { ApiError } from '@/shared/api/client'
import { fetchIdea, fetchRecentIdeas, fetchSavedIds, IdeaNotFoundError } from './api'

export const ideaKeys = {
  all: ['ideas'] as const,
  recent: () => [...ideaKeys.all, 'recent'] as const,
  detail: (id: string) => [...ideaKeys.all, 'detail', id] as const,
  /** 보관함과 관련된 조회는 모두 이 아래에 둔다. 저장·해제 뒤에 한 번에 새로 받는다 */
  saved: () => [...ideaKeys.all, 'saved'] as const,
  savedIds: () => [...ideaKeys.saved(), 'ids'] as const,
}

/** 서버가 거절한 요청(4xx)은 다시 보내도 같으므로 바로 알린다 */
function retry(failureCount: number, error: Error) {
  if (error instanceof IdeaNotFoundError || (error instanceof ApiError && error.status < 500))
    return false
  return failureCount < 1
}

export function recentIdeasQueryOptions() {
  return queryOptions({
    queryKey: ideaKeys.recent(),
    queryFn: ({ signal }) => fetchRecentIdeas(signal),
    retry,
  })
}

export function ideaQueryOptions(id: string) {
  return queryOptions({
    queryKey: ideaKeys.detail(id),
    queryFn: ({ signal }) => fetchIdea(id, signal),
    retry,
  })
}

/** 저장한 아이디어 ID 목록. 상세의 북마크·하단 버튼 상태에 쓴다 */
export function savedIdsQueryOptions() {
  return queryOptions({
    queryKey: ideaKeys.savedIds(),
    queryFn: ({ signal }) => fetchSavedIds(signal),
    retry,
  })
}
