import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query'
import { ideaKeys } from '@/features/idea'
import { exampleMode, fetchComments, fetchMyComments, fetchReactions } from './api'

export const communityKeys = {
  /** 내가 누른 하트·내 댓글이 들어 있어, 로그인할 때 아이디어와 같이 지워지도록 ideas 아래에 둔다 */
  all: [...ideaKeys.all, 'community'] as const,
  mine: () => [...communityKeys.all, 'mine'] as const,
  reactions: (ideaId: string) => [...communityKeys.all, ideaId, 'reactions'] as const,
  comments: (ideaId: string) => [...communityKeys.all, ideaId, 'comments'] as const,
}

export function myCommentsQueryOptions() {
  return queryOptions({
    queryKey: communityKeys.mine(),
    queryFn: ({ signal }) => fetchMyComments(signal),
    enabled: exampleMode(),
    // 상세에서 글을 쓰거나 지운 뒤 보관함을 다시 열면 최신 목록을 받는다.
    gcTime: 0,
    staleTime: 0,
    retry: false,
  })
}

export function reactionsQueryOptions(ideaId: string) {
  return queryOptions({
    queryKey: communityKeys.reactions(ideaId),
    queryFn: ({ signal }) => fetchReactions(ideaId, signal),
  })
}

export function commentsQueryOptions(ideaId: string) {
  return infiniteQueryOptions({
    queryKey: communityKeys.comments(ideaId),
    queryFn: ({ pageParam, signal }) => fetchComments(ideaId, pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  })
}
