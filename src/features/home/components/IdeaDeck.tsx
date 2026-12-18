import {
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type TouchEvent,
} from 'react'
import { CardNewsThumbnail, type IdeaCard } from '@/features/cardnews'
import { cn } from '@/shared/lib/cn'
import { Indicator } from '@/shared/ui/indicator/Indicator'
import { deckOffset, nextDeckIndex } from '../lib/deck'

/** 가로로 이만큼 움직여야 넘기기로 본다(px). 그 전에는 세로 스크롤·탭으로 둔다 */
const DRAG_START = 8
/** 처음·마지막 카드에서 더 밀 때 따라오는 비율 */
const EDGE_RESIST = 0.3

interface IdeaDeckProps {
  ideas: IdeaCard[]
  /** 카드를 눌렀을 때 갈 상세 주소 */
  getHref: (idea: IdeaCard) => string
  onToggleSave: (idea: IdeaCard) => void
  /** 처음 보여 줄 카드 번호(0부터). 상세에서 돌아왔을 때 보던 카드로 돌아가려고 받는다 */
  initialIndex?: number
  /** 지금 카드가 바뀌면 알린다 */
  onIndexChange?: (index: number) => void
  className?: string
}

interface Gesture {
  x: number
  y: number
  t: number
  /** 누르기 시작했을 때의 카드 번호 */
  from: number
  lastX: number
  axis?: 'x' | 'y'
}

/**
 * 피그마 홈 IdeaCard. 오늘의 아이디어를 옆으로 넘겨 본다.
 * 지금 카드는 261×326, 나머지는 230×288로 보인다(디자인 QA 12/17).
 * 첫 카드는 왼쪽, 마지막 카드는 오른쪽, 사이 카드는 가운데에 멈춘다.
 *
 * 브라우저 스크롤 스냅 대신 손가락 이동을 직접 받아 카드 줄을 옮긴다(12/18 빌드 13·14 실기기 문제).
 * 터치는 iOS에서 가장 확실한 터치 이벤트(touchstart/move/end)로 받고, 포인터 이벤트는 마우스에만 쓴다.
 * 빌드 15·16에서 포인터 이벤트로 받은 터치가 실기기에서 끊겨서 바꿨다.
 */
export function IdeaDeck({
  ideas,
  getHref,
  onToggleSave,
  initialIndex = 0,
  onIndexChange,
  className,
}: IdeaDeckProps) {
  const count = ideas.length
  const [current, setCurrent] = useState(initialIndex)
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [width, setWidth] = useState(0)
  const viewport = useRef<HTMLDivElement>(null)
  const gesture = useRef<Gesture>(undefined)
  // 넘기기로 끝난 손동작은 카드 탭(상세 이동)으로 처리하지 않는다
  const suppressClick = useRef(false)

  useLayoutEffect(() => {
    const element = viewport.current
    if (!element) return
    const update = () => setWidth(element.clientWidth)
    update()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const index = Math.min(Math.max(current, 0), Math.max(count - 1, 0))
  const offset = width ? deckOffset(index, count, width) : 0
  const atEdge = (index === 0 && dragX > 0) || (index === count - 1 && dragX < 0)
  const translate = -offset + (atEdge ? dragX * EDGE_RESIST : dragX)

  const show = (next: number) => {
    setCurrent(next)
    if (next !== index) onIndexChange?.(next)
  }

  const begin = (x: number, y: number, t: number) => {
    if (count < 2) return
    gesture.current = { x, y, t, from: index, lastX: x }
    suppressClick.current = false
  }

  const move = (x: number, y: number) => {
    const start = gesture.current
    if (!start) return
    const dx = x - start.x
    const dy = y - start.y
    if (!start.axis) {
      if (Math.abs(dx) < DRAG_START && Math.abs(dy) < DRAG_START) return
      start.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
      if (start.axis === 'x') setDragging(true)
    }
    if (start.axis !== 'x') return
    start.lastX = x
    setDragX(dx)
  }

  const end = (x: number | undefined, t: number) => {
    const start = gesture.current
    gesture.current = undefined
    if (!start || start.axis !== 'x') return
    const dx = (x ?? start.lastX) - start.x
    const velocity = dx / Math.max(t - start.t, 1)
    suppressClick.current = true
    // 누르는 동안 번호가 바뀌어도 누르기 시작한 카드 기준으로 한 장만 넘긴다
    show(nextDeckIndex(start.from, dx, velocity, count))
    setDragX(0)
    setDragging(false)
  }

  // 터치(아이폰)
  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0]
    if (event.touches.length !== 1 || !touch) return
    begin(touch.clientX, touch.clientY, event.timeStamp)
  }
  const onTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0]
    if (touch) move(touch.clientX, touch.clientY)
  }
  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    end(event.changedTouches[0]?.clientX, event.timeStamp)
  }
  const onTouchCancel = (event: TouchEvent<HTMLDivElement>) => {
    end(undefined, event.timeStamp)
  }

  // 마우스(웹). 터치·펜에서 오는 포인터 이벤트는 위 터치 이벤트가 맡는다
  const isMouse = (event: PointerEvent<HTMLDivElement>) => event.pointerType === 'mouse'
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (isMouse(event) && event.button === 0) begin(event.clientX, event.clientY, event.timeStamp)
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (isMouse(event)) move(event.clientX, event.clientY)
  }
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (isMouse(event)) end(event.clientX, event.timeStamp)
  }
  const onPointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    if (isMouse(event) && gesture.current) end(event.clientX, event.timeStamp)
  }

  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (!suppressClick.current) return
    suppressClick.current = false
    event.preventDefault()
    event.stopPropagation()
  }

  return (
    <div className={cn('flex flex-col', className)}>
      <div
        ref={viewport}
        className={cn(
          '-mx-5 touch-pan-y overflow-hidden select-none',
          // 길게 누르기 메뉴·사진 끌기가 손동작을 가로채지 않게 한다
          '[-webkit-touch-callout:none] [&_a]:[-webkit-user-drag:none] [&_img]:[-webkit-user-drag:none]',
        )}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchCancel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerLeave}
        onClickCapture={onClickCapture}
        // 링크·사진을 끌면 브라우저 기본 끌어 놓기가 시작되면서 손동작이 취소된다
        onDragStart={(event) => event.preventDefault()}
      >
        <ul
          aria-label="오늘의 아이디어"
          className={cn(
            'flex w-max items-center gap-3 px-5',
            !dragging && 'transition-transform duration-300 ease-out motion-reduce:transition-none',
          )}
          style={{ transform: `translateX(${translate}px)` }}
        >
          {ideas.map((idea, cardIndex) => (
            <li
              key={idea.id}
              className="shrink-0"
              // 키보드(Tab)로 옆 카드 링크에 들어가면 그 카드를 보여 준다. 터치·클릭 포커스는 무시한다
              onFocus={(event) => {
                if (event.target.matches(':focus-visible')) show(cardIndex)
              }}
            >
              <div
                className={cn(
                  'transition-[scale] duration-200 ease-out motion-reduce:transition-none',
                  cardIndex < index && 'origin-right scale-[0.8828]',
                  cardIndex > index && 'origin-left scale-[0.8828]',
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
      </div>
      {count > 1 && <Indicator count={count} current={index} className="py-3" />}
    </div>
  )
}
