import { CardNewsThumbnail, type IdeaCard } from '@/features/cardnews'
import { cn } from '@/shared/lib/cn'
import { CheckCircle } from '@/shared/ui/check-circle/CheckCircle'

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

/** 카드 전체를 덮는 선택 영역과 오른쪽 위 원형 체크(피그마 Check, 22px). */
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
    <label className="absolute inset-0 z-20 cursor-pointer has-focus-visible:ring-2 has-focus-visible:ring-gray-900">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        aria-label={`${label} 선택`}
        className="sr-only"
      />
      <CheckCircle checked={checked} className="absolute top-[13px] right-[15.5px]" />
    </label>
  )
}
