import { useState, type UIEvent } from 'react'
import { CardNewsThumbnail, type IdeaCard } from '@/features/cardnews'
import { cn } from '@/shared/lib/cn'
import { Indicator } from '@/shared/ui/indicator/Indicator'

/**
 * 카드 한 장 너비 + 카드 사이 간격. 스크롤 위치로 지금 몇 번째 카드인지 계산할 때 쓴다.
 * 가운데 카드는 왼쪽 정렬보다 조금 덜 넘어간 자리에서 멈추지만, 반올림하면 같은 번호가 나온다.
 */
const STEP = 320 + 12

interface IdeaDeckProps {
  ideas: IdeaCard[]
  /** 카드를 눌렀을 때 갈 상세 주소 */
  getHref: (idea: IdeaCard) => string
  onToggleSave: (idea: IdeaCard) => void
  className?: string
}

/**
 * 피그마 홈 IdeaCard — 오늘의 아이디어를 옆으로 넘겨 보는 카드 묶음.
 *
 * 넘기기와 멈춤 위치는 CSS 스크롤 스냅이 처리하고, JS는 지금 카드 번호만 계산한다.
 * 지금 카드는 320×400, 나머지는 0.8배(256×320)로 보인다. 크기 자체를 바꾸면 스크롤 중에
 * 레이아웃이 흔들려서, 자리는 320px로 두고 scale로만 줄인다.
 * 화면 가장자리까지 넘어가 보이도록 부모의 좌우 여백(20px)만큼 바깥으로 넓혔다.
 * 멈추는 위치는 첫 카드는 왼쪽, 마지막 카드는 오른쪽, 그 사이 카드는 화면 가운데다.
 */
export function IdeaDeck({ ideas, getHref, onToggleSave, className }: IdeaDeckProps) {
  const [current, setCurrent] = useState(0)

  const handleScroll = (event: UIEvent<HTMLUListElement>) => {
    const index = Math.round(event.currentTarget.scrollLeft / STEP)
    setCurrent(Math.min(Math.max(index, 0), ideas.length - 1))
  }

  return (
    <div className={cn('flex flex-col gap-6', className)}>
      <ul
        aria-label="오늘의 아이디어"
        onScroll={handleScroll}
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
                index < current && 'origin-right scale-80',
                index > current && 'origin-left scale-80',
              )}
            >
              <CardNewsThumbnail
                data={idea}
                href={getHref(idea)}
                saved={idea.saved}
                onToggleSave={() => onToggleSave(idea)}
              />
            </div>
          </li>
        ))}
      </ul>
      {ideas.length > 1 && <Indicator count={ideas.length} current={current} />}
    </div>
  )
}
