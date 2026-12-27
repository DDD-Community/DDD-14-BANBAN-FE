import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/icon/Icon'

/** 하트와 숫자. 누르면 빨갛게 채워진다. 누르는 동작은 감싸는 버튼이 맡는다 */
export function HeartCount({
  filled,
  count,
  popping = false,
  className,
}: {
  filled: boolean
  /** 아직 못 받았으면 숫자를 비워 둔다 */
  count: number | undefined
  /** 채워질 때 톡 튄다. 처음부터 채워져 있던 하트는 튀지 않게, 한 번이라도 눌렀을 때 켠다 */
  popping?: boolean
  className?: string
}) {
  return (
    <span className={cn('flex items-center gap-1 text-body-3 text-fg-tertiary', className)}>
      <Icon
        name={filled ? 'heart-filled' : 'heart-line'}
        className={cn(
          filled ? 'text-red' : 'text-gray-400',
          filled && popping && 'animate-pop motion-reduce:animate-none',
        )}
      />
      {count}
    </span>
  )
}
