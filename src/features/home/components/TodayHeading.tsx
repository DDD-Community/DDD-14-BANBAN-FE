import { categoryLabel, type Category } from '@/shared/lib/category'
import { cn } from '@/shared/lib/cn'
import { Chip } from '@/shared/ui/chip/Chip'
import { formatKoreanDate } from '../lib/countdown'

interface TodayHeadingProps {
  /** YYYY-MM-DD */
  date: string | null
  /** 온보딩에서 고른 관심 분야 */
  interest: Category
  className?: string
}

/**
 * 피그마 홈 DailyIdeaHeader — 날짜, '오늘의 뜰각', 관심 분야 칩.
 * TODO(디자인 확인): 칩 문구가 시안은 '개발·AI 도구', 공통 카테고리 이름은 '개발 / AI도구'라 서로 다르다.
 */
export function TodayHeading({ date, interest, className }: TodayHeadingProps) {
  return (
    <div className={cn('flex flex-col gap-0.5', className)}>
      {date && <p className="text-body-3 text-fg-tertiary">{formatKoreanDate(date)}</p>}
      <div className="flex items-center gap-3">
        <h1 className="text-head-1 whitespace-nowrap text-fg-primary">오늘의 뜰각</h1>
        <Chip asChild>
          <span>{categoryLabel[interest]}</span>
        </Chip>
      </div>
    </div>
  )
}
