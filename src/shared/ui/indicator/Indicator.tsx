import { cn } from '@/shared/lib/cn'

interface IndicatorProps {
  /** 전체 장 수 */
  count: number
  /** 현재 장 (0부터) */
  current: number
  className?: string
}

/**
 * 피그마 Home > Indicator — 카드가 몇 번째 장인지 보여 주는 점.
 * 현재 장은 라임색 막대(22×6), 나머지는 회색 점(6×6).
 * 홈 카드와 상세 넘겨보기에서 같이 쓴다.
 */
export function Indicator({ count, current, className }: IndicatorProps) {
  return (
    <div
      role="img"
      aria-label={`${count}장 중 ${current + 1}번째`}
      className={cn('flex items-center justify-center gap-[5px]', className)}
    >
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className={cn(
            'h-1.5 rounded-full transition-[width]',
            index === current ? 'w-[22px] bg-lime' : 'w-1.5 bg-gray-400',
          )}
        />
      ))}
    </div>
  )
}
