import { parseIdeaId } from '@/features/idea'
import { contentRequest } from '@/features/account/public'
import type { MyCommentsResponse } from '@/shared/api/community-contract'
import type { Comment, CommentsPage, Reactions, ReactionType, ReportReason } from './model'

export const exampleMode = () =>
  import.meta.env.VITE_ACCOUNT_DEMO === 'true' ||
  (import.meta.env.DEV && import.meta.env.MODE === 'mock')

// 내 댓글 목록·일괄 삭제는 서버 명세가 나오기 전까지 예시 서버에서만 사용한다.
async function myCommentsRequest(query: string, init: RequestInit) {
  if (!exampleMode()) throw new Error('댓글 보관함을 준비 중이에요')
  const { items } = await contentRequest<MyCommentsResponse>('/users/me/comments' + query, init)
  return items
}

export function fetchMyComments(signal: AbortSignal) {
  return myCommentsRequest('', { signal })
}

export function deleteMyComments(ids: string[]) {
  const query = new URLSearchParams()
  for (const id of ids) query.append('ids', id)
  return myCommentsRequest('?' + query.toString(), { method: 'DELETE' })
}

interface ServerComment {
  id: string
  parentId?: string | null
  authorId: string
  nickname: string
  body: string
  deleted: boolean
  heartCount: number
  hearted: boolean
}

function commentPath(ideaId: string) {
  const source = parseIdeaId(ideaId)
  if (!source) throw new Error('아이디어 주소를 확인해 주세요.')
  const query = new URLSearchParams({
    categoryId: String(source.categoryId),
    date: source.date,
    rank: String(source.rank),
  })
  return '/trend-ideas/card-news/comments?' + query.toString()
}

function toComment(comment: ServerComment, mine = false): Comment {
  return {
    id: comment.id,
    author: { id: comment.authorId, nickname: comment.deleted ? '' : comment.nickname },
    content: comment.deleted ? '삭제된 댓글이에요.' : comment.body,
    mine,
    likeCount: comment.heartCount,
    liked: comment.hearted,
    replies: [],
  }
}

// 목록은 답글이 원댓글보다 앞서 올 수도 있다.
function threadComments(comments: ServerComment[]): CommentsPage {
  const roots = new Map(comments.filter((c) => !c.parentId).map((c) => [c.id, toComment(c)]))
  for (const comment of comments) {
    if (comment.parentId && !comment.deleted)
      roots.get(comment.parentId)?.replies.push(toComment(comment))
  }
  return { items: Array.from(roots.values()), totalCount: roots.size, nextCursor: null }
}

export function fetchReactions(ideaId: string, signal?: AbortSignal) {
  return contentRequest<Reactions>(`/ideas/${ideaId}/reactions`, { signal })
}

export function setReaction(ideaId: string, type: ReactionType, on: boolean) {
  return contentRequest(`/ideas/${ideaId}/reactions/${type}`, { method: on ? 'PUT' : 'DELETE' })
}

export function fetchComments(ideaId: string, cursor: string | null, signal?: AbortSignal) {
  if (!exampleMode())
    return contentRequest<ServerComment[]>(commentPath(ideaId), { signal }).then(threadComments)
  const query = cursor ? `?${new URLSearchParams({ cursor })}` : ''
  return contentRequest<CommentsPage>(`/ideas/${ideaId}/comments${query}`, { signal })
}

const post = <T = void>(path: string, body?: object) =>
  contentRequest<T>(path, { method: 'POST', body: body && JSON.stringify(body) })

export async function createComment(ideaId: string, content: string, parentId?: string) {
  if (exampleMode())
    return post<Comment>(
      parentId
        ? '/comments/' + encodeURIComponent(parentId) + '/replies'
        : '/ideas/' + ideaId + '/comments',
      { content },
    )
  const created = await post<ServerComment>(commentPath(ideaId), { body: content, parentId })
  return toComment(created, true)
}

export function deleteComment(commentId: string) {
  return contentRequest(`/comments/${encodeURIComponent(commentId)}`, { method: 'DELETE' })
}

export function setCommentLike(commentId: string, on: boolean) {
  return contentRequest(
    `/comments/${encodeURIComponent(commentId)}/${exampleMode() ? 'like' : 'heart'}`,
    {
      method: on ? 'PUT' : 'DELETE',
    },
  )
}

export const reportComment = (commentId: string, reason: ReportReason) =>
  post(`/comments/${encodeURIComponent(commentId)}/reports`, { reason })

export const blockUser = (userId: string) =>
  exampleMode()
    ? post(`/users/${encodeURIComponent(userId)}/block`)
    : contentRequest('/users/me/blocks/' + encodeURIComponent(userId), { method: 'PUT' })
