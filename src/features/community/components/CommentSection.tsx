import { useEffect, useRef, useState } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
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

/** 피그마 comment section. 스크롤하면 다음 댓글을 이어서 받는다 */
export function CommentSection({ ideaId, focusCommentId, onNotify }: CommentSectionProps) {
  const comments = useInfiniteQuery(commentsQueryOptions(ideaId))
  const { data, hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = comments
  // 실패했을 때 바로 다시 받으면 요청이 끝없이 이어진다. 그때는 '다시 시도'를 기다린다
  const canLoadMore = hasNextPage && !isFetchingNextPage && !isFetchNextPageError
  const items = data?.pages.flatMap((page) => page.items) ?? []
  const [menuFor, setMenuFor] = useState<Comment | null>(null)
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const section = useRef<HTMLElement>(null)
  const end = useRef<HTMLDivElement>(null)

  // 끝이 보이기 조금 전에 다음 댓글을 받는다
  useEffect(() => {
    const target = end.current
    if (!target || !canLoadMore) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void fetchNextPage()
      },
      { rootMargin: '300px' },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [canLoadMore, fetchNextPage])

  // 알림이나 내가 쓴 댓글에서 들어왔으면 그 글이 나올 때까지 받아서 한 번만 찾아간다
  const found = useRef<string>(undefined)
  useEffect(() => {
    if (!data || !focusCommentId || found.current === focusCommentId) return
    const element = document.getElementById(commentElementId(focusCommentId))
    if (!element && comments.isFetching) return
    if (!element && hasNextPage) {
      if (canLoadMore) void fetchNextPage()
      return
    }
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
  }, [data, focusCommentId, comments.isFetching, hasNextPage, canLoadMore, fetchNextPage])

  return (
    <section
      ref={section}
      className="flex min-h-[290px] scroll-mt-10 flex-col gap-4 bg-real-white px-7 py-10"
    >
      <h2 className="text-head-2-s text-fg-primary">여러분의 생각은?</h2>
      <CommentForm ideaId={ideaId} onNotify={onNotify} />
      {data && (
        <p className="text-body-2-sb text-fg-secondary">댓글 {data.pages[0]?.totalCount ?? 0}개</p>
      )}
      {comments.isPending && <CommentsSkeleton />}
      {comments.isError && !data && (
        <LoadError message="댓글을 불러오지 못했어요" onRetry={() => void comments.refetch()} />
      )}
      {data && items.length === 0 && (
        <p className="py-6 text-center text-head-3 text-fg-primary">가장 먼저 댓글을 남겨보세요</p>
      )}
      {items.length > 0 && (
        <ul className="flex flex-col gap-4">
          {items.map((comment) => {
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
      {hasNextPage && (
        <div ref={end} className="min-h-6">
          {isFetchingNextPage && <CommentsSkeleton rows={1} />}
          {isFetchNextPageError && !isFetchingNextPage && (
            <LoadError message="댓글을 더 불러오지 못했어요" onRetry={() => void fetchNextPage()} />
          )}
        </div>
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

function CommentsSkeleton({ rows = 2 }: { rows?: number }) {
  return (
    <div aria-hidden className="flex animate-pulse flex-col gap-4 motion-reduce:animate-none">
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="flex flex-col gap-3 border-b-[1.5px] border-gray-150 pb-4">
          <div className="h-5 w-20 rounded bg-gray-150" />
          <div className="h-5 w-full rounded bg-gray-150" />
        </div>
      ))}
    </div>
  )
}
