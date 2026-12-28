import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/icon/Icon'

/** 하트와 숫자. 누르면 빨갛게 채워진다. 누르는 동작은 감싸는 버튼이 맡는다 */
export function HeartCount({
  filled,
  count,
  className,
}: {
  filled: boolean
  /** 아직 못 받았으면 숫자를 비워 둔다 */
  count: number | undefined
  className?: string
}) {
  return (
    <span className={cn('flex items-center gap-1 text-body-3 text-fg-tertiary', className)}>
      <Icon
        name={filled ? 'heart-filled' : 'heart-line'}
        className={filled ? 'text-red' : 'text-gray-400'}
      />
      {count}
    </span>
  )
}
