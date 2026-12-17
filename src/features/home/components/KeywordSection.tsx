import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { Chip } from '@/shared/ui/chip/Chip'
import type { KeywordRanking as Ranking } from '../api'
import { KeywordRanking } from './KeywordRanking'

const MAX_RANK = 5

interface KeywordSectionProps {
  rankings: Ranking[]
  className?: string
}

/**
 * 피그마 홈 KeywordsSection — '실시간 인기 키워드' 제목, 분야 탭, 5위까지의 순위.
 * UT 기획서 시안에 집계 시각이 없어 제목만 둔다.
 * 처음에는 첫 번째 탭을 보여 준다. 키워드가 없는 분야는 안내 문구를 보여 준다.
 */
export function KeywordSection({ rankings, className }: KeywordSectionProps) {
  const [field, setField] = useState(rankings[0]?.field)
  const selected = rankings.find((ranking) => ranking.field === field) ?? rankings[0]

  return (
    <section
      aria-labelledby="keyword-section-title"
      className={cn('flex flex-col gap-4', className)}
    >
      <h2 id="keyword-section-title" className="text-head-2 text-fg-primary">
        실시간 인기 키워드
      </h2>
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
      {selected &&
        (selected.keywords.length > 0 ? (
          <KeywordRanking keywords={selected.keywords.slice(0, MAX_RANK)} />
        ) : (
          // 순위 5줄과 같은 높이를 잡아 탭을 바꿔도 아래 화면이 흔들리지 않게 한다
          <p className="flex h-60 items-center justify-center text-body-1 text-fg-tertiary">
            아직 집계된 키워드가 없어요
          </p>
        ))}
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
