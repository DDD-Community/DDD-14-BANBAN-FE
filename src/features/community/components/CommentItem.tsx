import { useEffect, useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/icon/Icon'
import type { Notify } from '@/shared/ui/toast/Toast'
import type { Comment } from '../model'
import { useToggleCommentLike } from '../mutations'
import { CommentForm } from './CommentForm'
import { HeartCount } from './HeartCount'

/** 알림·내가 쓴 댓글에서 들어왔을 때 찾아갈 요소의 id */
export const commentElementId = (commentId: string) => `comment-${commentId}`

const smallButton =
  'relative rounded-sm outline-none before:absolute before:-inset-x-2 before:-inset-y-1.5 before:content-[""] focus-visible:ring-2 focus-visible:ring-gray-900'

/** 답글이 펼쳐지는 시간(ms). 아래 duration-250과 맞춘다 */
const EXPAND_MS = 250

interface CommentActions {
  ideaId: string
  onOpenMenu: (comment: Comment) => void
  onNotify: Notify
}

interface CommentItemProps extends CommentActions {
  comment: Comment
  /** 처음부터 답글을 펼친다. 답글 알림으로 들어왔을 때 */
  defaultExpanded?: boolean
  /** 답글 입력칸은 한 번에 한 댓글에만 연다 */
  replying: boolean
  onReplyingChange: (replying: boolean) => void
}

/** 피그마 comment card. 답글에는 다시 답글을 달 수 없다 */
export function CommentItem({
  comment,
  defaultExpanded = false,
  replying,
  onReplyingChange,
  ...actions
}: CommentItemProps) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  const [writtenId, setWrittenId] = useState<string>()
  const { replies } = comment

  // 방금 쓴 답글은 맨 아래에 붙어 하단 버튼에 가리거나 화면 밖에 있으므로, 다 펼쳐진 뒤 찾아간다
  useEffect(() => {
    if (!writtenId) return
    const timer = window.setTimeout(() => {
      const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      document
        .getElementById(commentElementId(writtenId))
        ?.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' })
    }, EXPAND_MS)
    return () => window.clearTimeout(timer)
  }, [writtenId])

  return (
    <li
      id={commentElementId(comment.id)}
      className="flex scroll-mt-[calc(env(safe-area-inset-top)+56px)] animate-slide-down flex-col gap-4 border-b-[1.5px] border-gray-150 pb-4 motion-reduce:animate-none"
    >
      {comment.deleted ? (
        <article aria-label="삭제된 댓글" className="text-body-2-r text-fg-tertiary outline-none">
          삭제된 댓글이에요
        </article>
      ) : (
        <article
          aria-label={`${comment.author.nickname}님의 댓글`}
          className="flex flex-col gap-5 outline-none"
        >
          <CommentText comment={comment} onOpenMenu={actions.onOpenMenu} />
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-expanded={replying}
              // 다른 답글을 쓰다 누르면 입력칸이 먼저 풀려 버튼이 밀린다
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onReplyingChange(!replying)}
              className={cn(smallButton, 'flex items-center gap-1 text-body-3-sb text-fg-tertiary')}
            >
              <Icon name="comment" />
              답글달기
            </button>
            <LikeButton comment={comment} {...actions} />
          </div>
        </article>
      )}

      {replies.length > 0 && (
        <div className="-mt-1 flex flex-col">
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
            className={cn(
              smallButton,
              'ml-2 flex items-center gap-1 self-start text-body-3-sb text-gray-400',
            )}
          >
            <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={16} />
            {expanded ? '답글 접기' : `답글 ${replies.length}개 더보기`}
          </button>
          {/* 접힌 답글도 그려 두고 높이만 0으로 줄인다. 그래야 펼칠 때와 접을 때 모두 부드럽게 움직인다 */}
          <div
            inert={!expanded}
            className={cn(
              'grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none',
              expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0',
            )}
          >
            <div className="min-h-0 overflow-hidden">
              <ul className="flex flex-col gap-2 pt-3 pl-4">
                {replies.map((reply) => (
                  <li
                    key={reply.id}
                    id={commentElementId(reply.id)}
                    className="animate-slide-down motion-reduce:animate-none"
                  >
                    <article
                      aria-label={`${reply.author.nickname}님의 답글`}
                      className="flex flex-col gap-4 rounded-lg bg-gray-100 p-4 outline-none"
                    >
                      <CommentText comment={reply} onOpenMenu={actions.onOpenMenu} />
                      <LikeButton comment={reply} {...actions} className="self-end" />
                    </article>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {replying && !comment.deleted && (
        <CommentForm
          ideaId={actions.ideaId}
          parentId={comment.id}
          onNotify={actions.onNotify}
          onWritten={(replyId) => {
            onReplyingChange(false)
            // 방금 쓴 답글이 바로 보이게 펼친다
            setExpanded(true)
            setWrittenId(replyId)
          }}
        />
      )}
    </li>
  )
}

function CommentText({
  comment,
  onOpenMenu,
}: Pick<CommentActions, 'onOpenMenu'> & { comment: Comment }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center">
        <h3 className="min-w-0 flex-1 truncate text-body-2-b text-gray-600">
          {comment.author.nickname}
        </h3>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`${comment.author.nickname}님 댓글 메뉴`}
          onClick={() => onOpenMenu(comment)}
          className={cn(smallButton, 'text-fg-tertiary before:-inset-3')}
        >
          <Icon name="more" size={20} />
        </button>
      </div>
      <p className="text-body-2-r wrap-anywhere whitespace-pre-wrap text-fg-primary">
        {comment.content}
      </p>
    </div>
  )
}

function LikeButton({
  comment,
  ideaId,
  onNotify,
  className,
}: Pick<CommentActions, 'ideaId' | 'onNotify'> & { comment: Comment; className?: string }) {
  const toggleLike = useToggleCommentLike(ideaId, comment.id)
  const [pressed, setPressed] = useState(false)
  return (
    <button
      type="button"
      aria-pressed={comment.liked}
      aria-label={`하트 ${comment.likeCount}개`}
      onClick={() => {
        setPressed(true)
        toggleLike.mutate(!comment.liked, {
          onError: () => onNotify('하트를 남기지 못했어요', true),
        })
      }}
      className={cn(smallButton, className)}
    >
      <HeartCount filled={comment.liked} count={comment.likeCount} popping={pressed} />
    </button>
  )
}
