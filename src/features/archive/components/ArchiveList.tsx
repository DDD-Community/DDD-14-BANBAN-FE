import { useCallback, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useRouter } from '@tanstack/react-router'
import { commentsQueryOptions } from '@/features/community'
import { ideaQueryOptions } from '@/features/idea'
import { Icon } from '@/shared/ui/icon/Icon'
import { Chip } from '@/shared/ui/chip/Chip'
import { CheckCircle } from '@/shared/ui/check-circle/CheckCircle'

interface ArchiveEntry {
  id: string
  title: string
  keyword?: string
  description: string
  href: string
  commentTarget?: { ideaId: string; likeCount: number; parentId: string | null }
}

export function ArchiveList({
  entries,
  label,
  editing,
  deleting,
  selectedIds,
  onToggleSelect,
}: {
  entries: ArchiveEntry[]
  label: string
  editing: boolean
  deleting: boolean
  selectedIds: string[]
  onToggleSelect: (id: string) => void
}) {
  const router = useRouter({ warn: false })
  return (
    <ul aria-label={label} className="grid grid-cols-1 gap-3">
      {entries.map((entry) => {
        const content = entry.commentTarget ? (
          <ArchiveComment entry={entry} target={entry.commentTarget} />
        ) : (
          <div className="min-w-0 flex-1">
            <Chip
              asChild
              variant="tertiary"
              className="flex w-fit max-w-full px-2 py-1 text-body-3 whitespace-normal"
            >
              <span>{entry.keyword}</span>
            </Chip>
            <p className="mt-2 text-head-3 text-fg-primary">{entry.title}</p>
            <p className="mt-2 break-words text-body-2 text-fg-secondary">{entry.description}</p>
          </div>
        )
        const checked = selectedIds.includes(entry.id)
        const cardClass = 'block min-w-0 rounded-2xl bg-real-white p-4'
        return (
          <li key={entry.id}>
            {editing ? (
              <label className="grid cursor-pointer grid-cols-[24px_minmax(0,1fr)] items-center gap-3 rounded-2xl has-focus-visible:ring-2">
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={deleting}
                  onChange={() => onToggleSelect(entry.id)}
                  aria-label={(entry.commentTarget ? entry.description : entry.title) + ' 선택'}
                  className="sr-only"
                />
                <CheckCircle checked={checked} />
                <div className={cardClass}>{content}</div>
              </label>
            ) : router && entry.commentTarget ? (
              <Link
                to="/ideas/$ideaId"
                params={{ ideaId: entry.commentTarget.ideaId }}
                search={{ comment: entry.id }}
                resetScroll={false}
                className={cardClass}
              >
                {content}
              </Link>
            ) : router ? (
              <Link to={entry.href} className={cardClass}>
                {content}
              </Link>
            ) : (
              <a href={entry.href} className={cardClass}>
                {content}
              </a>
            )}
          </li>
        )
      })}
    </ul>
  )
}

// 내 댓글 응답에 없는 제목, 원댓글과 답글 수는 화면에 가까워지면 상세와 같은 캐시에서 읽는다.
function ArchiveComment({
  entry,
  target,
}: {
  entry: ArchiveEntry
  target: NonNullable<ArchiveEntry['commentTarget']>
}) {
  const [visible, setVisible] = useState(false)
  const observe = useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      ([item]) => {
        if (!item?.isIntersecting) return
        setVisible(true)
        observer.disconnect()
      },
      { rootMargin: '160px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const idea = useQuery({ ...ideaQueryOptions(target.ideaId), enabled: visible })
  const thread = useQuery({
    ...commentsQueryOptions(target.ideaId),
    enabled: visible,
    select: (comments) => comments.find(({ id }) => id === (target.parentId ?? entry.id)),
  })
  const isReply = target.parentId != null
  const parent = thread.data

  return (
    <div ref={observe} className="grid min-w-0 grid-cols-1 gap-2">
      <p className="truncate text-body-3-sb text-fg-tertiary">{idea.data?.name || entry.title}</p>
      {isReply ? (
        <>
          {thread.isPending ? (
            <div aria-hidden className="h-4 w-2/3 rounded bg-gray-100" />
          ) : (
            <p className="truncate text-body-3-r text-fg-tertiary">
              {parent?.deleted
                ? '삭제된 댓글이에요'
                : parent?.content || '원래 댓글을 볼 수 없어요'}
            </p>
          )}
          <p className="flex items-center gap-1 text-head-3 text-fg-primary">
            <Icon name="reply" size={16} />
            <span className="truncate">{entry.description}</span>
          </p>
        </>
      ) : (
        <p className="line-clamp-2 text-head-3 text-fg-primary">{entry.description}</p>
      )}
      <div className="flex items-center gap-3 text-body-3 text-gray-400">
        <span className="flex items-center gap-1">
          <Icon name="heart-line" size={14} />
          <span className="sr-only">좋아요 </span>
          {target.likeCount}
        </span>
        {!isReply && thread.data && <span>답글 {thread.data.replies.length}</span>}
      </div>
    </div>
  )
}
