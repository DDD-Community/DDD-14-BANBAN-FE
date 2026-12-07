import { cn } from '@/shared/lib/cn'

export interface Source {
  name: string
  logo: string
}

interface SourceChipProps {
  sources: Source[]
  /** 예: GitHub 트렌딩 · GeekNews 8건 · 12월 1일 수집 */
  summary: string
  className?: string
}

/** 피그마 SourceChip — 근거 출처 로고를 겹쳐 보여 주는 반투명 알약. */
export function SourceChip({ sources, summary, className }: SourceChipProps) {
  return (
    <p
      className={cn(
        'flex w-full items-center gap-2 overflow-hidden rounded-full bg-[rgb(241_242_245/0.5)] py-1.5 pr-3 pl-2',
        className,
      )}
    >
      <span className="flex shrink-0">
        {sources.map((source, index) => (
          <img
            key={source.name}
            src={source.logo}
            alt={source.name}
            width={24}
            height={24}
            className={cn(
              'size-6 rounded-full border border-line-default bg-real-white object-contain',
              index < sources.length - 1 && '-mr-1.5',
            )}
          />
        ))}
      </span>
      <span className="truncate text-body-3 text-fg-primary">{summary}</span>
    </p>
  )
}
