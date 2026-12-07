import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button/Button'
import { Icon } from '@/shared/ui/icon/Icon'

interface DetailBottomCTAProps {
  saved: boolean
  onToggleSave: () => void
  onShare: () => void
  className?: string
}

/**
 * 피그마 BottomCTA — 상세 화면 하단 고정 버튼. 저장(넓게) + 공유(정사각형).
 * TODO(디자인 확인): 이미 저장한 상태의 문구가 시안에 없어 '보관함에서 빼기'로 임시 지정.
 */
export function DetailBottomCTA({ saved, onToggleSave, onShare, className }: DetailBottomCTAProps) {
  return (
    <div className={cn('flex gap-2.5 px-5 pt-3 pb-6', className)}>
      <Button variant="black" className="flex-1" aria-pressed={saved} onClick={onToggleSave}>
        {saved ? '보관함에서 빼기' : '보관함에 저장'}
      </Button>
      <Button
        variant="black"
        fullWidth={false}
        className="w-14 px-0"
        aria-label="공유하기"
        onClick={onShare}
      >
        <Icon name="share" className="text-white" />
      </Button>
    </div>
  )
}
