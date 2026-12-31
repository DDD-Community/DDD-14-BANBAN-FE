import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { LoadError } from '@/shared/ui/load-error/LoadError'
import type { Notify } from '@/shared/ui/toast/Toast'
import type { Comment } from '../model'
import { commentsQueryOptions } from '../queries'
import { CommentForm } from './CommentForm'
import { CommentItem, commentElementId } from './CommentItem'
import { CommentMenu } from './CommentMenu'

interface CommentSectionProps {
  ideaId: string
  /** 들어오자마자 보여 줄 댓글이나 답글. 답글이면 펼친 채로 보여 준다 */
  focusCommentId?: string
  onNotify: Notify
}

/** 피그마 comment section */
export function CommentSection({ ideaId, focusCommentId, onNotify }: CommentSectionProps) {
  const { data, isPending, isFetching, isError, refetch } = useQuery({
    ...commentsQueryOptions(ideaId),
    // 방금 달린 답글의 알림으로 들어오면 받아 둔 목록에는 그 답글이 없다
    refetchOnMount: focusCommentId ? 'always' : true,
  })
  const [menuFor, setMenuFor] = useState<Comment | null>(null)
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const section = useRef<HTMLElement>(null)

  // 알림이나 내가 쓴 댓글에서 들어왔으면 그 글을 한 번만 찾아간다
  const found = useRef<string>(undefined)
  useEffect(() => {
    if (!data || !focusCommentId || found.current === focusCommentId) return
    const element = document.getElementById(commentElementId(focusCommentId))
    if (!element && isFetching) return
    found.current = focusCommentId
    // 그사이 지워진 글이면 댓글이 시작하는 곳을 보여 준다
    if (element) {
      const article = element.querySelector('article')
      if (article) {
        article.tabIndex = -1
        article.focus({ preventScroll: true })
      }
      element.scrollIntoView({ block: 'center' })
    } else section.current?.scrollIntoView()
  }, [data, focusCommentId, isFetching])

  return (
    <section
      ref={section}
      // 글을 쓰는 동안 맨 아래 댓글이나 댓글이 없는 화면도 키보드 위로 올릴 수 있게 여백을 둔다
      className="flex min-h-[290px] scroll-mt-10 flex-col gap-4 bg-real-white px-7 py-10 has-[textarea:focus]:pb-[50vh]"
    >
      <h2 className="text-head-2-s text-fg-primary">여러분의 생각은?</h2>
      <CommentForm ideaId={ideaId} onNotify={onNotify} />
      {data && (
        <p className="text-body-2-sb text-fg-secondary">
          댓글 {data.filter(({ deleted }) => !deleted).length}개
        </p>
      )}
      {isPending && <CommentsSkeleton />}
      {isError && !data && (
        <LoadError message="댓글을 불러오지 못했어요" onRetry={() => void refetch()} />
      )}
      {data?.length === 0 && (
        <p className="py-6 text-center text-head-3 text-fg-primary">가장 먼저 댓글을 남겨보세요</p>
      )}
      {data && data.length > 0 && (
        <ul className="flex flex-col gap-4">
          {data.map((comment) => {
            const hasTarget = comment.replies.some(({ id }) => id === focusCommentId)
            return (
              <CommentItem
                // 답글 알림을 누르면 그 답글이 있는 댓글을 펼친 채로 다시 그린다
                key={hasTarget ? `${comment.id}-${focusCommentId}` : comment.id}
                ideaId={ideaId}
                comment={comment}
                defaultExpanded={hasTarget}
                replying={replyingTo === comment.id}
                onReplyingChange={(replying) => setReplyingTo(replying ? comment.id : null)}
                onOpenMenu={setMenuFor}
                onNotify={onNotify}
              />
            )
          })}
        </ul>
      )}
      <CommentMenu
        ideaId={ideaId}
        comment={menuFor}
        onClose={() => setMenuFor(null)}
        onNotify={onNotify}
      />
    </section>
  )
}

function CommentsSkeleton() {
  return (
    <div aria-hidden className="flex animate-pulse flex-col gap-4 motion-reduce:animate-none">
      {[0, 1].map((row) => (
        <div key={row} className="flex flex-col gap-3 border-b-[1.5px] border-gray-150 pb-4">
          <div className="h-5 w-20 rounded bg-gray-150" />
          <div className="h-5 w-full rounded bg-gray-150" />
        </div>
      ))}
    </div>
  )
}
