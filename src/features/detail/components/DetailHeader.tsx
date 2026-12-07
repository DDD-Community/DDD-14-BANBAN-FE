import { cn } from '@/shared/lib/cn'
import { IconButton } from '@/shared/ui/icon-button/IconButton'
import { ViewToggle, type ViewMode } from '@/shared/ui/view-toggle/ViewToggle'

interface DetailHeaderProps {
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
  onBack: () => void
  saved: boolean
  onToggleSave: () => void
  onShare: () => void
  className?: string
}

/**
 * 피그마 Header=상세 — 상세 화면 이미지 위에 올라가는 헤더.
 * 왼쪽 뒤로 가기, 가운데 보기 방식 토글, 오른쪽 저장·공유.
 * TODO(디자인 확인): 저장된 상태 아이콘이 시안에 없어 아이콘 세트의 'Bookmark fill'(라임)로 바꿔 보여 준다.
 */
export function DetailHeader({
  viewMode,
  onViewModeChange,
  onBack,
  saved,
  onToggleSave,
  onShare,
  className,
}: DetailHeaderProps) {
  return (
    <header className={cn('flex h-11 items-center justify-between px-4 text-white', className)}>
      <div className="flex w-16 items-center">
        <IconButton
          icon="chevron-backward"
          label="뒤로 가기"
          onClick={onBack}
          className="text-white"
        />
      </div>
      <ViewToggle value={viewMode} onValueChange={onViewModeChange} background="image" />
      <div className="flex items-center justify-end gap-4">
        <IconButton
          icon={saved ? 'bookmark-filled' : 'bookmark-line'}
          label={saved ? '보관함에서 빼기' : '보관함에 저장'}
          aria-pressed={saved}
          onClick={onToggleSave}
          className={saved ? 'text-lime' : 'text-white'}
        />
        <IconButton icon="share" label="공유하기" onClick={onShare} className="text-white" />
      </div>
    </header>
  )
}
