import { contentRequest } from '@/features/account/public'
import type { Comment, CommentsPage, Reactions, ReactionType, ReportReason } from './model'

// TODO(서버 명세): 아래 주소는 모두 가정한 값이다. 명세가 나오면 이 파일에서 맞춘다

export function fetchReactions(ideaId: string, signal?: AbortSignal) {
  return contentRequest<Reactions>(`/ideas/${ideaId}/reactions`, { signal })
}

export function setReaction(ideaId: string, type: ReactionType, on: boolean) {
  return contentRequest(`/ideas/${ideaId}/reactions/${type}`, { method: on ? 'PUT' : 'DELETE' })
}

export function fetchComments(ideaId: string, cursor: string | null, signal?: AbortSignal) {
  const query = cursor ? `?${new URLSearchParams({ cursor })}` : ''
  return contentRequest<CommentsPage>(`/ideas/${ideaId}/comments${query}`, { signal })
}

const post = <T = void>(path: string, body?: object) =>
  contentRequest<T>(path, { method: 'POST', body: body && JSON.stringify(body) })

export const createComment = (ideaId: string, content: string) =>
  post<Comment>(`/ideas/${ideaId}/comments`, { content })

export const createReply = (commentId: string, content: string) =>
  post<Comment>(`/comments/${encodeURIComponent(commentId)}/replies`, { content })

export function deleteComment(commentId: string) {
  return contentRequest(`/comments/${encodeURIComponent(commentId)}`, { method: 'DELETE' })
}

export function setCommentLike(commentId: string, on: boolean) {
  return contentRequest(`/comments/${encodeURIComponent(commentId)}/like`, {
    method: on ? 'PUT' : 'DELETE',
  })
}

export const reportComment = (commentId: string, reason: ReportReason) =>
  post(`/comments/${encodeURIComponent(commentId)}/reports`, { reason })

export const blockUser = (userId: string) => post(`/users/${encodeURIComponent(userId)}/block`)
