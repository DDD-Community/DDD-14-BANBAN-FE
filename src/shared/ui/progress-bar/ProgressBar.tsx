import { cn } from '@/shared/lib/cn'

interface ProgressBarProps {
  /** 전체 단계 수 (피그마는 3·4단계) */
  total: number
  /** 지금 단계 (1부터) */
  current: number
  /** 스크린 리더가 읽을 이름 */
  label?: string
  className?: string
}

/**
 * 피그마 카드뉴스 상세 > Progress Bar — 넘겨보기에서 몇 번째 장인지 보여 주는 막대.
 * 지나온 단계까지 진하게 채운다.
 */
export function ProgressBar({
  total,
  current,
  label = '카드뉴스 진행',
  className,
}: ProgressBarProps) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={current}
      aria-valuetext={`${total}장 중 ${current}번째`}
      className={cn('flex gap-1.5 pt-1', className)}
    >
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={cn(
            'h-[5px] flex-1 rounded-[3px]',
            index < current ? 'bg-gray-900' : 'bg-gray-200',
          )}
        />
      ))}
    </div>
  )
}
