import type { ReactionsResponse, ReactionType } from '@/shared/api/community-contract'

export type { ReactionType }
export type Reactions = ReactionsResponse

export interface Comment {
  id: string
  author: { id: string; nickname: string }
  /** 내가 쓴 댓글 */
  mine: boolean
  content: string
  likeCount: number
  liked: boolean
  /** 지웠지만 답글이 남아 있어 자리만 남은 댓글 */
  deleted: boolean
  /** 달린 순서. 답글에는 다시 답글을 달 수 없어 항상 비어 있다 */
  replies: Comment[]
}

/** 댓글·답글 최대 글자 수(띄어쓰기 포함) */
export const MAX_COMMENT_LENGTH = 200

/** 신고 이유. 하나만 고른다. 서버에는 이 문구가 그대로 남는다 */
export const reportReasons = [
  '욕설이나 비방이에요',
  '광고나 도배예요',
  '음란하거나 불쾌해요',
  '개인정보가 있어요',
  '다른 이유예요',
] as const

export type ReportReason = (typeof reportReasons)[number]
