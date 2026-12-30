/**
 * GET·POST /trend-ideas/card-news/comments — 댓글과 답글이 한 목록에 오래된 것부터 온다.
 * 답글이 남아 있는 댓글을 지우면 자리만 남아서 authorId·nickname·body가 null이다.
 */
export interface CommentResponse {
  id: string
  /** 답글이면 어느 댓글에 달렸는지. 답글에는 다시 답글을 달 수 없다 */
  parentId: string | null
  authorId: string | null
  nickname: string | null
  body: string | null
  deleted: boolean
  heartCount: number
  hearted: boolean
  createdAt: string
  updatedAt: string
}

/** 예시 서버 전용. 보관함에서 댓글과 답글을 작성 순서대로 보여 준다. */
export interface MyCommentsResponse {
  items: {
    id: string
    content: string
    likeCount: number
    ideaId: string
    title: string
    replyCount: number
  }[]
}

/** 유저로 사용하고 싶어요 / 빌더로 만들고 싶어요 */
export type ReactionType = 'USER' | 'BUILDER'

/** GET /ideas/{ideaId}/reactions. TODO(서버): 아직 없어서 가정한 모양이다 */
export type ReactionsResponse = Record<ReactionType, { count: number; reacted: boolean }>
