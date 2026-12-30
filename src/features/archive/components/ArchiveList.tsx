import { Link, useRouter } from '@tanstack/react-router'
import { CheckCircle } from '@/shared/ui/check-circle/CheckCircle'

interface ArchiveEntry {
  id: string
  title: string
  keyword: string
  description: string
  href: string
  commentTarget?: { ideaId: string; commentId: string }
}

export function ArchiveList({
  entries,
  label,
  editing,
  selectedIds,
  onToggleSelect,
}: {
  entries: ArchiveEntry[]
  label: string
  editing: boolean
  selectedIds: string[]
  onToggleSelect: (id: string) => void
}) {
  const router = useRouter({ warn: false })
  return (
    <ul aria-label={label} className="grid gap-3">
      {entries.map((entry) => {
        const content = (
          <div className="min-w-0 flex-1">
            <span className="inline-block rounded-full bg-line-default px-2.5 py-1 text-body-3 text-fg-secondary">
              {entry.keyword}
            </span>
            <p className="mt-2 text-head-3 text-fg-primary">{entry.title}</p>
            <p className="mt-1 break-words text-body-2 text-fg-secondary">{entry.description}</p>
          </div>
        )
        const checked = selectedIds.includes(entry.id)
        const cardClass = 'block min-w-0 rounded-xl bg-real-white p-4'
        return (
          <li key={entry.id}>
            {editing ? (
              <label className="grid cursor-pointer grid-cols-[22px_minmax(0,1fr)] items-center gap-3 rounded-xl has-focus-visible:ring-2">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleSelect(entry.id)}
                  aria-label={entry.title + ' 선택'}
                  className="sr-only"
                />
                <CheckCircle checked={checked} />
                <div className={cardClass}>{content}</div>
              </label>
            ) : router && entry.commentTarget ? (
              <Link
                to="/ideas/$ideaId"
                params={{ ideaId: entry.commentTarget.ideaId }}
                search={{ view: 'spread', comment: entry.commentTarget.commentId }}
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
