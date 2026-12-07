import { useRef, useState, type UIEvent } from 'react'

/**
 * 가로 스크롤 스냅 목록에서 지금 몇 번째 항목이 보이는지 계산한다.
 * 넘기기·멈춤은 CSS(snap-x)가 하고, 여기서는 번호 계산과 버튼으로 옮기기만 맡는다.
 *
 * @param count 항목 수
 * @param getStep 항목 하나만큼 넘길 때 움직이는 거리(px). 카드 너비가 고정이면 상수, 화면 너비만큼이면 list.clientWidth
 *
 * @example
 * const { listRef, index, onScroll, scrollToIndex } = useSnapIndex(3, () => 332)
 * <ul ref={listRef} onScroll={onScroll} className="snap-x snap-mandatory overflow-x-auto">…</ul>
 */
export function useSnapIndex(count: number, getStep: (list: HTMLElement) => number) {
  const listRef = useRef<HTMLUListElement>(null)
  const [index, setIndex] = useState(0)

  const clamp = (value: number) => Math.min(Math.max(value, 0), count - 1)

  const onScroll = (event: UIEvent<HTMLElement>) => {
    const step = getStep(event.currentTarget)
    if (step > 0) setIndex(clamp(Math.round(event.currentTarget.scrollLeft / step)))
  }

  const scrollToIndex = (next: number) => {
    const target = clamp(next)
    setIndex(target)
    const list = listRef.current
    if (!list) return
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
    list.scrollTo?.({ left: target * getStep(list), behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  return { listRef, index, onScroll, scrollToIndex }
}
