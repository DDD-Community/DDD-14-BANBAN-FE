import { cn } from '@/shared/lib/cn'
import { Icon } from '../icon/Icon'

interface CheckCircleProps {
  /** true면 라임 원에 체크(피그마 Check/selected), false면 빈 원(Check/empty) */
  checked: boolean
  className?: string
}

/**
 * 피그마 Check — 22px 원형 체크 표시. 보관함 선택 체크박스와 토스트 아이콘에 같이 쓴다.
 * 모양만 그리는 장식이라 스크린 리더에는 숨긴다. 선택 상태는 감싸는 input·문구로 전달한다.
 */
export function CheckCircle({ checked, className }: CheckCircleProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-[22px] shrink-0 items-center justify-center rounded-full',
        checked
          ? 'bg-lime text-fg-primary drop-shadow-[0_1px_1px_rgb(0_0_0/0.25)]'
          : 'border border-gray-200 bg-white/1 shadow-[0_1px_2px_0_rgb(0_0_0/0.25)]',
        className,
      )}
    >
      {checked && <Icon name="check" />}
    </span>
  )
}
