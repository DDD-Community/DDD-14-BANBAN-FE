import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query'
import { ideaKeys } from '@/features/idea'
import { fetchComments, fetchReactions } from './api'

export const communityKeys = {
  /** 내가 누른 하트·내 댓글이 들어 있어, 로그인할 때 아이디어와 같이 지워지도록 ideas 아래에 둔다 */
  all: [...ideaKeys.all, 'community'] as const,
  reactions: (ideaId: string) => [...communityKeys.all, ideaId, 'reactions'] as const,
  comments: (ideaId: string) => [...communityKeys.all, ideaId, 'comments'] as const,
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
