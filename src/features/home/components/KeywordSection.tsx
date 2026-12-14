import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { Chip } from '@/shared/ui/chip/Chip'
import type { KeywordRanking as Ranking } from '../api'
import { formatMonthDayTime } from '../lib/countdown'
import { KeywordRanking } from './KeywordRanking'

const MAX_RANK = 5

interface KeywordSectionProps {
  rankings: Ranking[]
  /** 순위를 집계한 ISO 시각. 제목 오른쪽에 '12/13 7:30 기준'으로 보여 준다 */
  aggregatedAt: string
  className?: string
}

/**
 * 피그마 홈 KeywordsSection — '실시간 인기 키워드' 제목과 집계 시각, 분야 탭, 5위까지의 순위.
 * 처음에는 첫 번째 탭을 보여 준다.
 */
export function KeywordSection({ rankings, aggregatedAt, className }: KeywordSectionProps) {
  const [field, setField] = useState(rankings[0]?.field)
  const selected = rankings.find((ranking) => ranking.field === field) ?? rankings[0]

  return (
    <section
      aria-labelledby="keyword-section-title"
      className={cn('flex flex-col gap-4', className)}
    >
      <div className="flex items-center justify-between">
        <h2 id="keyword-section-title" className="text-head-2 text-fg-primary">
          실시간 인기 키워드
        </h2>
        <time dateTime={aggregatedAt} className="text-caption tracking-[0.5px] text-fg-tertiary">
          {formatMonthDayTime(aggregatedAt)} 기준
        </time>
      </div>
      <div role="group" aria-label="분야" className="flex gap-1.5 overflow-x-auto">
        {rankings.map((ranking) => {
          const active = ranking === selected
          return (
            <Chip
              key={ranking.field}
              variant={active ? 'black' : 'tertiary'}
              aria-pressed={active}
              onClick={() => setField(ranking.field)}
            >
              {ranking.field}
            </Chip>
          )
        })}
      </div>
      {selected && <KeywordRanking keywords={selected.keywords.slice(0, MAX_RANK)} />}
    </section>
  )
}

/** 순위를 받는 동안 같은 높이(5줄 × 48px)를 잡아 두는 자리 */
export function KeywordSectionSkeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('flex flex-col gap-4', className)}>
      <div className="h-6 w-36 rounded bg-gray-100" />
      <div className="h-8 w-full rounded-lg bg-gray-100" />
      <div className="h-60 w-full rounded-lg bg-gray-100" />
    </div>
  )
}
