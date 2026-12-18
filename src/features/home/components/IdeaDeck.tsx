import { CardNewsThumbnail, type IdeaCard } from '@/features/cardnews'
import { cn } from '@/shared/lib/cn'
import { useEffect, useRef, useState, type UIEvent } from 'react'
import { Indicator } from '@/shared/ui/indicator/Indicator'

/** 카드 너비 + 간격. 스크롤 위치를 이 값으로 나눠 반올림하면 지금 카드 번호가 된다 */
const STEP = 261 + 12
/** 마지막 scroll 이벤트 뒤 이만큼 조용하면 넘기기가 끝난 것으로 본다(ms) */
const SETTLE_MS = 120

interface IdeaDeckProps {
  ideas: IdeaCard[]
  /** 카드를 눌렀을 때 갈 상세 주소 */
  getHref: (idea: IdeaCard) => string
  onToggleSave: (idea: IdeaCard) => void
  className?: string
}

/**
 * 피그마 홈 IdeaCard. 오늘의 아이디어를 옆으로 넘겨 본다.
 * 지금 카드는 261×326, 나머지는 230×288로 보인다(디자인 QA 12/17).
 * 크기를 바꾸면 스크롤 중에 흔들려서 scale로만 줄인다.
 * 첫 카드는 왼쪽, 마지막 카드는 오른쪽, 사이 카드는 가운데에 멈춘다.
 *
 * 지금 카드 번호는 넘기기가 멈춘 뒤에만 바꾼다. 넘기는 도중에 카드 크기(scale) 클래스가 바뀌면
 * iOS WebKit이 스냅 위치를 다시 계산하면서 이전 카드로 되돌아가는 문제가 있었다(12/18 실기기).
 */
export function IdeaDeck({ ideas, getHref, onToggleSave, className }: IdeaDeckProps) {
  const [current, setCurrent] = useState(0)
  const settleTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(settleTimer.current), [])

  const onScroll = (event: UIEvent<HTMLUListElement>) => {
    const list = event.currentTarget
    clearTimeout(settleTimer.current)
    settleTimer.current = setTimeout(() => {
      const next = Math.round(list.scrollLeft / STEP)
      setCurrent(Math.min(Math.max(next, 0), ideas.length - 1))
    }, SETTLE_MS)
  }

  return (
    <div className={cn('flex flex-col', className)}>
      <ul
        aria-label="오늘의 아이디어"
        onScroll={onScroll}
        className={cn(
          '-mx-5 flex snap-x snap-mandatory scroll-px-5 items-center gap-3 overflow-x-auto px-5',
          '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        )}
      >
        {ideas.map((idea, index) => (
          <li
            key={idea.id}
            className={cn(
              'shrink-0',
              index === 0 ? 'snap-start' : index === ideas.length - 1 ? 'snap-end' : 'snap-center',
            )}
          >
            <div
              className={cn(
                'transition-[scale] duration-200 ease-out motion-reduce:transition-none',
                index < current && 'origin-right scale-[0.8828]',
                index > current && 'origin-left scale-[0.8828]',
              )}
            >
              <CardNewsThumbnail
                data={idea}
                href={getHref(idea)}
                saved={idea.saved}
                onToggleSave={() => onToggleSave(idea)}
                size="deck"
              />
            </div>
          </li>
        ))}
      </ul>
      {ideas.length > 1 && <Indicator count={ideas.length} current={current} className="py-3" />}
    </div>
  )
}
