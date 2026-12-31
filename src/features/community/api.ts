import { contentRequest } from '@/features/account/public'
import { ideaIdOf, ideaPath } from '@/features/idea'
import type { AuthoredCommentResponse, CommentResponse } from '@/shared/api/community-contract'
import { toComment, toComments } from './lib/comments'
import type { Comment, Reactions, ReactionType, ReportReason } from './model'

/** 예시 데이터로 답하는 곳(dev:mock, 테스트 계정 빌드). 서버에 아직 없는 기능은 여기서만 켠다 */
export const exampleMode = () =>
  import.meta.env.VITE_ACCOUNT_DEMO === 'true' ||
  (import.meta.env.DEV && import.meta.env.MODE === 'mock')

export async function fetchMyComments(signal: AbortSignal) {
  const comments = await contentRequest<AuthoredCommentResponse[]>('/users/me/comments', { signal })
  return comments.map((comment) => ({
    id: comment.id,
    ideaId: ideaIdOf(comment),
    date: comment.date,
    nickname: comment.nickname,
    content: comment.body,
    likeCount: comment.heartCount,
    isReply: comment.parentId != null,
  }))
}

// TODO(서버): 유저로·빌더로 하트는 아직 API가 없다. 나오면 아래 두 주소를 맞추고 TryCards의 준비 중 안내를 뺀다
export function fetchReactions(ideaId: string, signal?: AbortSignal) {
  return contentRequest<Reactions>(`/ideas/${ideaId}/reactions`, { signal })
}

export function setReaction(ideaId: string, type: ReactionType, on: boolean) {
  return contentRequest(`/ideas/${ideaId}/reactions/${type}`, { method: on ? 'PUT' : 'DELETE' })
}

export async function fetchComments(
  ideaId: string,
  signal?: AbortSignal,
  myNickname?: string,
): Promise<Comment[]> {
  const [comments, me] = await Promise.all([
    contentRequest<CommentResponse[]>(ideaPath(ideaId, 'comments'), { signal }),
    // 닉네임을 못 받아도 댓글은 읽을 수 있게 한다
    myNickname
      ? { nickname: myNickname }
      : contentRequest<{ nickname: string }>('/users/me/nickname', { signal }).catch(
          () => undefined,
        ),
  ])
  return toComments(comments, me?.nickname)
}

/** parentId가 있으면 그 댓글의 답글이다 */
export async function createComment(ideaId: string, content: string, parentId?: string) {
  const response = await contentRequest<CommentResponse>(ideaPath(ideaId, 'comments'), {
    method: 'POST',
    body: JSON.stringify({ body: content, parentId }),
  })
  return toComment(response, true)
}

const commentPath = (commentId: string) => `/comments/${encodeURIComponent(commentId)}`

export function deleteComment(commentId: string) {
  return contentRequest(commentPath(commentId), { method: 'DELETE' })
}

// 서버는 한 건씩만 지운다. 동시에 보내는 요청 수를 제한하고, 실패한 항목만 다시 선택한다.
export async function deleteMyComments(ids: string[]) {
  const failed: string[] = []
  for (let start = 0; start < ids.length; start += 4) {
    const batch = ids.slice(start, start + 4)
    const results = await Promise.allSettled(batch.map(deleteComment))
    failed.push(...batch.filter((_, index) => results[index]?.status === 'rejected'))
  }
  return failed
}

export function setCommentLike(commentId: string, on: boolean) {
  return contentRequest(`${commentPath(commentId)}/heart`, { method: on ? 'PUT' : 'DELETE' })
}

export function reportComment(commentId: string, reason: ReportReason) {
  return contentRequest(`${commentPath(commentId)}/reports`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  })
}

export function blockUser(userId: string) {
  return contentRequest(`/users/me/blocks/${encodeURIComponent(userId)}`, { method: 'PUT' })
}
