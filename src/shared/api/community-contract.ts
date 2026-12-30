/*
 * 상세의 하트·댓글이 쓰는 응답.
 * TODO(서버 명세): 아직 서버에 없어 기획서 화면 플로우 ②·④·⑤에 필요한 값만 가정했다.
 * 명세가 나오면 이 파일과 features/community/api.ts만 맞춘다.
 */

/** 유저로 사용하고 싶어요 / 빌더로 만들고 싶어요 */
export type ReactionType = 'USER' | 'BUILDER'

/** GET /ideas/{ideaId}/reactions */
export type ReactionsResponse = Record<ReactionType, { count: number; reacted: boolean }>

export interface CommentResponse {
  id: string
  author: { id: string; nickname: string }
  /** 내가 쓴 댓글 */
  mine: boolean
  content: string
  likeCount: number
  liked: boolean
  /** 달린 순서. 답글에는 다시 답글을 달 수 없어 항상 비어 있다 */
  replies: CommentResponse[]
}

/** GET /ideas/{ideaId}/comments?cursor= — 최신 댓글부터 */
export interface CommentsResponse {
  /** 답글을 뺀 댓글 수 */
  totalCount: number
  items: CommentResponse[]
  /**
   * 다음 댓글을 받을 때 넘기는 값. 더 없으면 null.
   * 새 댓글이 맨 위에 붙어서, 쪽 번호로 받으면 같은 댓글이 두 번 온다
   */
  nextCursor: string | null
}

/** 예시 서버 전용. 보관함에서 댓글과 답글을 작성 순서대로 보여 준다. */
export interface MyCommentsResponse {
  items: (Pick<CommentResponse, 'id' | 'content' | 'likeCount'> & {
    ideaId: string
    title: string
    replyCount: number
  })[]
}

export type ReportReason = 'ABUSE' | 'SPAM' | 'SEXUAL' | 'PRIVACY' | 'OTHER'
