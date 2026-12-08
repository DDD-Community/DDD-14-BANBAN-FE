import { useLayoutEffect, useRef } from 'react'
import { cn } from '@/shared/lib/cn'
import { KeywordRow } from './KeywordRow'

interface KeywordRankingProps {
  /** 1위부터 순서대로. 순서가 바뀌면 각 줄이 새 자리로 미끄러지듯 이동한다 */
  keywords: string[]
  className?: string
}

const MOVE = { duration: 450, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }

/**
 * 실시간 키워드 순위 목록.
 * 순위가 바뀌면 이전 위치에서 새 위치로 움직이는 애니메이션(FLIP)을 보여 준다.
 * 새로 들어온 키워드는 서서히 나타난다. '동작 줄이기' 설정을 켠 사용자에게는 움직이지 않는다.
 */
export function KeywordRanking({ keywords, className }: KeywordRankingProps) {
  const rows = useRef(new Map<string, HTMLLIElement>())
  const lastTops = useRef(new Map<string, number>())

  useLayoutEffect(() => {
    // 애니메이션을 지원하지 않는 환경(테스트 등)이나 '동작 줄이기' 설정에서는 위치만 기억한다
    const reduceMotion =
      typeof Element.prototype.animate !== 'function' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
    const nextTops = new Map<string, number>()

    rows.current.forEach((row, keyword) => {
      const top = row.getBoundingClientRect().top
      nextTops.set(keyword, top)
      if (reduceMotion) return

      const lastTop = lastTops.current.get(keyword)
      if (lastTop === undefined) {
        // 처음 보이는 줄은 첫 렌더가 아닐 때만 나타나는 효과를 준다
        if (lastTops.current.size > 0) {
          row.animate([{ opacity: 0 }, { opacity: 1 }], MOVE)
        }
        return
      }
      const delta = lastTop - top
      if (delta !== 0) {
        row.animate([{ transform: `translateY(${delta}px)` }, { transform: 'translateY(0)' }], MOVE)
      }
    })

    lastTops.current = nextTops
  }, [keywords])

  return (
    <ol aria-label="실시간 키워드 순위" className={cn('flex flex-col', className)}>
      {keywords.map((keyword, index) => (
        <KeywordRow
          key={keyword}
          ref={(row) => {
            if (row) rows.current.set(keyword, row)
            else rows.current.delete(keyword)
          }}
          rank={index + 1}
          keyword={keyword}
        />
      ))}
    </ol>
  )
}
