import type {
  CommentResponse,
  CommentsResponse,
  ReactionsResponse,
  ReactionType,
  ReportReason,
} from '@/shared/api/community-contract'

/*
 * 화면이 쓰는 모양. 지금은 가정한 서버 응답과 같다.
 * 명세가 달라지면 api.ts에서 이 모양으로 바꾸고 화면은 그대로 둔다.
 */
export type { ReactionType, ReportReason }
export type Reactions = ReactionsResponse
export type Comment = CommentResponse
export type CommentsPage = CommentsResponse

/** 댓글·답글 최대 글자 수(띄어쓰기 포함) */
export const MAX_COMMENT_LENGTH = 200

/** 신고 이유. 하나만 고른다 */
export const reportReasons: { value: ReportReason; label: string }[] = [
  { value: 'ABUSE', label: '욕설이나 비방이에요' },
  { value: 'SPAM', label: '광고나 도배예요' },
  { value: 'SEXUAL', label: '음란하거나 불쾌해요' },
  { value: 'PRIVACY', label: '개인정보가 있어요' },
  { value: 'OTHER', label: '다른 이유예요' },
]
