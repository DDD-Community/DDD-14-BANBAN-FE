import type { CommentResponse } from '@/shared/api/community-contract'
import type { Comment } from '../model'

export function toComment(response: CommentResponse, mine: boolean): Comment {
  return {
    id: response.id,
    author: { id: response.authorId ?? '', nickname: response.nickname ?? '' },
    mine,
    content: response.body ?? '',
    likeCount: response.heartCount,
    liked: response.hearted,
    deleted: response.deleted,
    replies: [],
  }
}

/**
 * 한 목록으로 온 댓글과 답글을 묶는다. 댓글은 최신이 앞, 답글은 달린 순서.
 * 서버가 내 댓글인지 알려 주지 않아 닉네임으로 가린다. 닉네임은 겹칠 수 없고, 바꾸면 전에 쓴 댓글도 같이 바뀐다.
 */
export function toComments(responses: CommentResponse[], myNickname?: string): Comment[] {
  const under = (id: string | null) =>
    responses
      .filter(({ parentId }) => parentId === id)
      .map((response) => toComment(response, response.nickname === myNickname))
  return under(null)
    .map((comment) => ({ ...comment, replies: under(comment.id) }))
    .reverse()
}

/** 댓글이나 답글 하나를 바꾼다 */
export function updateComment(
  comments: Comment[],
  id: string,
  change: (comment: Comment) => Comment,
): Comment[] {
  return comments.map((comment) =>
    comment.id === id
      ? change(comment)
      : {
          ...comment,
          replies: comment.replies.map((reply) => (reply.id === id ? change(reply) : reply)),
        },
  )
}

/** 새 댓글은 맨 위에, 답글은 그 댓글의 답글 맨 아래에 넣는다 */
export function insertComment(comments: Comment[], comment: Comment, parentId?: string) {
  if (!parentId) return [comment, ...comments]
  return updateComment(comments, parentId, (parent) => ({
    ...parent,
    replies: [...parent.replies, comment],
  }))
}
