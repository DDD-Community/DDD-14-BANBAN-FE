import { interestLabel, type InterestCategory } from '@/shared/lib/category'
import { cn } from '@/shared/lib/cn'
import { Chip } from '@/shared/ui/chip/Chip'
import { formatKoreanDate } from '../lib/countdown'

interface TodayHeadingProps {
  /** YYYY-MM-DD */
  date: string | null
  /** 온보딩에서 고른 관심 분야 */
  interest: InterestCategory
  className?: string
}

/**
 * 피그마 홈 DailyIdeaHeader — 날짜, '오늘의 뜰각', 관심 분야 칩.
 * 칩에는 온보딩에서 고른 분야 이름을 그대로 쓴다(카드 테마 이름과 다를 수 있다. 예: 게임 → 개발·AI 테마).
 */
export function TodayHeading({ date, interest, className }: TodayHeadingProps) {
  return (
    <div className={cn('flex flex-col gap-0.5', className)}>
      {date && <p className="text-body-3 text-fg-tertiary">{formatKoreanDate(date)}</p>}
      <div className="flex items-center gap-3">
        <h1 className="text-head-1 whitespace-nowrap text-fg-primary">오늘의 뜰각</h1>
        <Chip asChild>
          <span>{interestLabel[interest]}</span>
        </Chip>
      </div>
    </div>
  )
}
