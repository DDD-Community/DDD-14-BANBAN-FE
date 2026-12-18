import { useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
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
  className?: string
}

/**
 * 피그마 홈 IdeaCard. 오늘의 아이디어를 옆으로 넘겨 본다.
 * 지금 카드는 261×326, 나머지는 230×288로 보인다(디자인 QA 12/17).
 * 첫 카드는 왼쪽, 마지막 카드는 오른쪽, 사이 카드는 가운데에 멈춘다.
 *
 * 브라우저 스크롤 스냅 대신 손가락 이동을 직접 받아 카드 줄을 옮긴다.
 * iOS 실기기에서 스크롤 스냅이 3번째 카드에 멈췄다가 2번째로 되돌아가는 문제가
 * 두 번 고쳐도 남아서(12/18 빌드 13·14), 멈출 카드를 코드에서 정하도록 바꿨다.
 */
export function IdeaDeck({ ideas, getHref, onToggleSave, className }: IdeaDeckProps) {
  const count = ideas.length
  const [current, setCurrent] = useState(0)
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [width, setWidth] = useState(0)
  const viewport = useRef<HTMLDivElement>(null)
  const gesture = useRef<{
    id: number
    x: number
    y: number
    t: number
    from: number
    /** 마지막으로 받은 가로 위치. 취소·캡처 해제 이벤트는 좌표가 비어 있을 수 있어서 이걸 쓴다 */
    lastX: number
    axis?: 'x' | 'y'
  }>(undefined)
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

  const index = Math.min(current, count - 1)
  const offset = width ? deckOffset(index, count, width) : 0
  const atEdge = (index === 0 && dragX > 0) || (index === count - 1 && dragX < 0)
  const translate = -offset + (atEdge ? dragX * EDGE_RESIST : dragX)

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (count < 2 || (event.pointerType === 'mouse' && event.button !== 0)) return
    gesture.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      t: event.timeStamp,
      from: index,
      lastX: event.clientX,
    }
    suppressClick.current = false
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = gesture.current
    if (!start || start.id !== event.pointerId) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (!start.axis) {
      if (Math.abs(dx) < DRAG_START && Math.abs(dy) < DRAG_START) return
      start.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
      if (start.axis === 'y') return
      event.currentTarget.setPointerCapture?.(event.pointerId)
      setDragging(true)
    }
    if (start.axis === 'x') {
      start.lastX = event.clientX
      setDragX(dx)
    }
  }

  const finish = (event: PointerEvent<HTMLDivElement>) => {
    const start = gesture.current
    gesture.current = undefined
    if (!start || start.id !== event.pointerId || start.axis !== 'x') return
    const dx = (event.type === 'pointerup' ? event.clientX : start.lastX) - start.x
    const velocity = dx / Math.max(event.timeStamp - start.t, 1)
    suppressClick.current = true
    // 누르는 동안 포커스 등으로 번호가 바뀌어도 누르기 시작한 카드 기준으로 한 장만 넘긴다
    setCurrent(nextDeckIndex(start.from, dx, velocity, count))
    setDragX(0)
    setDragging(false)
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
        className="-mx-5 touch-pan-y overflow-hidden select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finish}
        onPointerCancel={finish}
        // 터치는 처음 닿은 요소(카드 안쪽)가 포인터를 잡고 있다가, 위에서 덱으로 옮길 때 안쪽 요소에
        // lostpointercapture가 생겨 여기까지 올라온다. 덱 자신이 잡은 걸 놓쳤을 때만 끝낸다(12/18 빌드 15 실기기)
        onLostPointerCapture={(event) => {
          if (event.target === event.currentTarget) finish(event)
        }}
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
                if (event.target.matches(':focus-visible')) setCurrent(cardIndex)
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
