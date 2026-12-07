import { CardNewsThumbnail, type IdeaCard } from '@/features/cardnews'
import { cn } from '@/shared/lib/cn'

interface ArchiveGridProps {
  ideas: IdeaCard[]
  getHref: (idea: IdeaCard) => string
  /** 편집 중이면 카드를 눌러도 상세로 가지 않고 선택만 바뀐다 */
  editing: boolean
  selectedIds: string[]
  onToggleSelect: (id: string) => void
  className?: string
}

/**
 * 피그마 보관함 — 저장한 카드뉴스 썸네일 2열.
 * 편집 중에는 카드 위에 선택 영역(체크박스)을 덮어서 링크 대신 선택이 눌리게 한다.
 */
export function ArchiveGrid({
  ideas,
  getHref,
  editing,
  selectedIds,
  onToggleSelect,
  className,
}: ArchiveGridProps) {
  return (
    <ul aria-label="저장한 아이디어" className={cn('grid grid-cols-2 gap-4', className)}>
      {ideas.map((idea) => (
        <li key={idea.id} className="relative flex justify-center">
          <CardNewsThumbnail data={idea} href={getHref(idea)} size="archive" />
          {editing && (
            <SelectOverlay
              label={idea.ideaName}
              checked={selectedIds.includes(idea.id)}
              onChange={() => onToggleSelect(idea.id)}
            />
          )}
        </li>
      ))}
    </ul>
  )
}

/**
 * 카드 전체를 덮는 선택 영역과 오른쪽 위 원형 체크박스(22px).
 * TODO(디자인 확인): 피그마 체크 아이콘을 MCP 사용 한도로 받지 못해 체크 표시는 CSS로 비슷하게 그렸다. 받으면 Icon으로 바꾼다.
 */
function SelectOverlay({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: () => void
}) {
  return (
    <label className="absolute inset-0 z-20 cursor-pointer rounded-[4px] has-focus-visible:ring-2 has-focus-visible:ring-gray-900">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        aria-label={`${label} 선택`}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={cn(
          'absolute top-3 right-4 flex size-[22px] items-center justify-center rounded-full border-2',
          checked ? 'border-lime bg-lime' : 'border-real-white bg-real-black/20',
        )}
      >
        {checked && (
          <span className="mb-0.5 h-2.5 w-1.5 rotate-45 border-r-2 border-b-2 border-fg-primary" />
        )}
      </span>
    </label>
  )
}
