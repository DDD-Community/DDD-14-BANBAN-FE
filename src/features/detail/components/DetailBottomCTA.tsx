import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button/Button'
import { Icon } from '@/shared/ui/icon/Icon'

interface DetailBottomCTAProps {
  saved: boolean
  /** 아직 저장하지 않았을 때 누르면 저장한다. */
  onSave: () => void
  /** 저장한 뒤에는 버튼이 '저장됨'으로 바뀌고, 누르면 보관함으로 이동한다. */
  onOpenArchive: () => void
  /** 없으면 공유 버튼을 숨기고 저장 버튼이 전체 폭을 쓴다 */
  onShare?: () => void
  className?: string
}

/**
 * 피그마 BottomCTA — 상세 화면 하단 고정 버튼. 저장(라임, 넓게) + 공유(흰 정사각형, onShare가 있을 때만).
 * 저장 전 '보관함에 저장' → 저장 후 체크와 '저장됨'(누르면 보관함으로 이동). 저장 해제는 헤더 북마크에서 한다.
 */
export function DetailBottomCTA({
  saved,
  onSave,
  onOpenArchive,
  onShare,
  className,
}: DetailBottomCTAProps) {
  return (
    <div className={cn('flex gap-2.5 px-5 pt-3 pb-6', className)}>
      <Button
        className="flex-1"
        leftIcon={saved ? 'check-large' : undefined}
        onClick={saved ? onOpenArchive : onSave}
      >
        {saved ? '저장됨' : '보관함에 저장'}
      </Button>
      {onShare && (
        <Button
          variant="outline"
          fullWidth={false}
          className="w-14 px-0"
          aria-label="공유하기"
          onClick={onShare}
        >
          <Icon name="share" />
        </Button>
      )}
    </div>
  )
}
