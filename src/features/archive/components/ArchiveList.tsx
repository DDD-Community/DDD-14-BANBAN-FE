import { Link, useRouter } from '@tanstack/react-router'
import { Icon } from '@/shared/ui/icon/Icon'
import { Chip } from '@/shared/ui/chip/Chip'
import { CheckCircle } from '@/shared/ui/check-circle/CheckCircle'

interface ArchiveEntry {
  id: string
  title: string
  keyword?: string
  description: string
  href: string
  commentTarget?: { ideaId: string; likeCount: number; replyCount: number }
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
    <ul aria-label={label} className="grid gap-3">
      {entries.map((entry) => {
        const content = entry.commentTarget ? (
          <div className="grid min-w-0 gap-2">
            <p className="truncate text-body-3 text-fg-tertiary">{entry.title}</p>
            <p className="line-clamp-2 text-head-3 text-fg-primary">{entry.description}</p>
            <div className="flex items-center gap-3 text-body-3 text-gray-400">
              <span className="flex items-center gap-1">
                <Icon name="heart-line" size={14} />
                <span className="sr-only">좋아요 </span>
                {entry.commentTarget.likeCount}
              </span>
              <span>답글 {entry.commentTarget.replyCount}</span>
            </div>
          </div>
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
