import { useRef, useState, type UIEvent } from 'react'

/** 버튼으로 옮기는 부드러운 스크롤이 끝나기를 기다리는 최대 시간(ms) */
const PROGRAMMATIC_SCROLL_MS = 600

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
  // 버튼으로 옮기는 중에는 지나가는 위치의 scroll 이벤트가 번호를 되돌리지 않게 목표를 기억해 둔다
  const target = useRef<{ index: number; timer: ReturnType<typeof setTimeout> } | null>(null)

  const clamp = (value: number) => Math.min(Math.max(value, 0), count - 1)

  const releaseTarget = () => {
    if (target.current) clearTimeout(target.current.timer)
    target.current = null
  }

  const onScroll = (event: UIEvent<HTMLElement>) => {
    const step = getStep(event.currentTarget)
    if (step <= 0) return
    const current = clamp(Math.round(event.currentTarget.scrollLeft / step))
    if (target.current) {
      if (current === target.current.index) releaseTarget()
      return
    }
    setIndex(current)
  }

  const scrollToIndex = (next: number) => {
    const goal = clamp(next)
    setIndex(goal)
    releaseTarget()
    // 사용자가 중간에 손으로 밀어 다른 곳에 멈춰도 번호가 다시 따라가도록 일정 시간 뒤 풀어 준다
    target.current = { index: goal, timer: setTimeout(releaseTarget, PROGRAMMATIC_SCROLL_MS) }
    const list = listRef.current
    if (!list) return
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
    list.scrollTo?.({ left: goal * getStep(list), behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  return { listRef, index, onScroll, scrollToIndex }
}
