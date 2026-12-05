import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/cn'

interface KeywordRowProps extends ComponentProps<'li'> {
  rank: number
  keyword: string
}

/**
 * 피그마 Home > KeywordRow — 실시간 키워드 순위 한 줄.
 * <ol> 안에 넣어 쓴다.
 * TODO(디자인 확인): 피그마 설명에 순위 변동(▲n / ▼n / NEW / –)이 있지만 시안에 아직 없어서 넣지 않았다.
 */
export function KeywordRow({ rank, keyword, className, ...props }: KeywordRowProps) {
  return (
    <li className={cn('flex h-12 items-center gap-3 px-1', className)} {...props}>
      <span className="w-5 shrink-0 text-center text-head-3 text-gray-900">{rank}</span>
      <span className="min-w-0 flex-1 truncate text-body-1 text-fg-primary">{keyword}</span>
    </li>
  )
}
