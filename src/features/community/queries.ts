import type { Comment } from './model'
import { queryOptions, type QueryClient, type QueryFilters } from '@tanstack/react-query'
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
    // 서버에 아직 없어 실제 서버에는 묻지 않는다
    enabled: exampleMode(),
  })
}

export function commentsQueryOptions(ideaId: string) {
  return queryOptions({
    queryKey: communityKeys.comments(ideaId),
    queryFn: ({ client, signal }) => {
      // 보관함에서는 내 댓글에 닉네임이 있어 아이디어마다 따로 요청할 필요가 없다.
      const mine = client.getQueryData(myCommentsQueryOptions().queryKey)
      return fetchComments(ideaId, signal, mine?.[0]?.nickname)
    },
  })
}

// 설정에서 저장한 닉네임을 이미 열어 본 상세의 댓글과 답글에 즉시 반영한다.
export async function updateCommentNickname(client: QueryClient, nickname: string) {
  const filter: QueryFilters = {
    queryKey: communityKeys.all,
    predicate: ({ queryKey }) => queryKey.at(-1) === 'comments',
  }
  await client.cancelQueries(filter)
  const rename = (comment: Comment): Comment =>
    comment.mine && !comment.deleted
      ? { ...comment, author: { ...comment.author, nickname } }
      : comment
  client.setQueriesData<Comment[]>(filter, (comments) =>
    comments?.map((comment) => ({ ...rename(comment), replies: comment.replies.map(rename) })),
  )
  void client.invalidateQueries(filter)
}
