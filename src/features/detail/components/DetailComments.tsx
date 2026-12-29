import { useEffect, useRef } from 'react'
import { cn } from '@/shared/lib/cn'
import {
  mockCommentIdea,
  useMockIdeaComments,
  type IdeaComment,
} from '@/shared/mocks/idea-comments'

export function DetailComments({
  ideaId,
  focusComment,
}: {
  ideaId: string
  focusComment?: string
}) {
  const { threads } = useMockIdeaComments()
  const comments = ideaId === mockCommentIdea.id ? threads : []
  const target = useRef<HTMLElement>(null)
  const unavailable = useRef<HTMLParagraphElement>(null)
  const found = comments.some(
    (thread) => thread.id === focusComment || thread.replies.some(({ id }) => id === focusComment),
  )

  useEffect(() => {
    if (!focusComment) return
    const frame = requestAnimationFrame(() => {
      const element = found ? target.current : unavailable.current
      element?.focus({ preventScroll: true })
      element?.scrollIntoView({ block: 'center', behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [focusComment, found])

  if (!comments.length && !focusComment) return null

  function renderComment(comment: IdeaComment) {
    const selected = comment.id === focusComment
    return (
      <article
        id={`comment-${comment.id}`}
        ref={selected ? target : undefined}
        tabIndex={selected ? -1 : undefined}
        className={cn('space-y-1 rounded-lg px-2 py-3', selected && 'bg-lime/15 outline-none')}
        aria-label={`${comment.author}의 댓글`}
      >
        <p className="text-body-2 font-bold text-fg-primary">{comment.author}</p>
        <p className="break-words text-body-2 text-fg-secondary">{comment.text}</p>
      </article>
    )
  }

  return (
    <section aria-labelledby="idea-comments-title" className="px-5 pt-4 pb-8">
      <h2 id="idea-comments-title" className="text-head-3 text-fg-primary">
        여러분의 생각은?
      </h2>
      {focusComment && !found && (
        <p
          ref={unavailable}
          tabIndex={-1}
          role="status"
          className="mt-3 text-body-2 text-fg-secondary"
        >
          이 댓글을 볼 수 없어요.
        </p>
      )}
      {comments.length > 0 && (
        <>
          <p className="mt-4 text-body-2 text-fg-secondary">댓글 {comments.length}개</p>
          <ul className="divide-y divide-line-default">
            {comments.map((thread) => (
              <li key={thread.id} className="py-1">
                {renderComment(thread)}
                {thread.replies.length > 0 && (
                  <details
                    key={focusComment}
                    open={thread.replies.some(({ id }) => id === focusComment)}
                    className="mx-2 mb-2"
                  >
                    <summary className="cursor-pointer py-2 text-body-3 text-fg-tertiary">
                      답글 {thread.replies.length}개
                    </summary>
                    <ul className="rounded-lg bg-line-default px-2">
                      {thread.replies.map((reply) => (
                        <li key={reply.id}>{renderComment(reply)}</li>
                      ))}
                    </ul>
                  </details>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
