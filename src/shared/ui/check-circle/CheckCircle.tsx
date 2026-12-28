import { cn } from '@/shared/lib/cn'
import { Icon } from '../icon/Icon'

interface CheckCircleProps {
  /** true면 라임 원에 체크(피그마 check box fill), false면 빈 원(check box empty) */
  checked: boolean
  /** 선택 체크박스는 24, 토스트 앞 체크는 20 */
  size?: 20 | 24
  className?: string
}

/**
 * 피그마 check box — 원형 체크 표시. 보관함 선택 체크박스와 토스트 아이콘에 같이 쓴다.
 * 모양만 그리는 장식이라 스크린 리더에는 숨긴다. 선택 상태는 감싸는 input·문구로 전달한다.
 */
export function CheckCircle({ checked, size = 24, className }: CheckCircleProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full',
        size === 24 ? 'size-6' : 'size-5',
        checked ? 'bg-lime text-black' : 'border border-gray-200',
        className,
      )}
    >
      {checked && <Icon name="check" size={size === 24 ? 14 : 12} />}
    </span>
  )
}
