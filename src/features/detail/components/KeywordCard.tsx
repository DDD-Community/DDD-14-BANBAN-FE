import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { Icon, type IconName } from '@/shared/ui/icon/Icon'

interface KeywordCardProps {
  /** 이름 앞부분(가는 글씨). 예: 'mjmirza/' */
  prefix?: string
  name: string
  /** 예: GitHub 트렌딩 · 12. 1. 수집 */
  meta: string
  /** 없으면 오른쪽 수치를 그리지 않는다(상세 검색어 카드, 디자인 QA 12/18) */
  metric?: { icon: IconName; value: ReactNode; label: string }
  className?: string
}

/** 피그마 KeywordCard — 아이디어의 근거가 된 대표 항목(저장소 등)과 핵심 수치. */
export function KeywordCard({ prefix, name, meta, metric, className }: KeywordCardProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 overflow-hidden rounded-2xl border border-line-default bg-real-white p-4',
        className,
      )}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <p className="flex min-w-0 gap-0.5 text-body-2 text-fg-primary">
          {prefix && <span className="font-light tracking-normal">{prefix}</span>}
          <span className="truncate">{name}</span>
        </p>
        {meta && <p className="text-body-3 text-fg-tertiary">{meta}</p>}
      </div>
      {metric && (
        <p className="flex shrink-0 items-center gap-1 text-head-3 text-fg-primary">
          <Icon name={metric.icon} size={20} className="text-lime" />
          <span className="sr-only">{metric.label} </span>
          {metric.value}
        </p>
      )}
    </div>
  )
}
