import { useRef, type MouseEvent, type PointerEvent, type TouchEvent } from 'react'

/** 세로로 이만큼 움직여야 끌기로 본다(px). 그 전에는 탭으로 둔다 */
const DRAG_START = 6
/** 손가락을 멈췄다가 떼면(ms) 튕기기로 보지 않는다 */
const REST_MS = 80

interface Gesture {
  startY: number
  y: number
  t: number
  velocity: number
  dragging: boolean
}

interface VerticalDragOptions {
  /** 끄는 동안 부른다. dy는 누르기 시작한 곳에서 움직인 거리(px, 아래가 +) */
  onDrag: (dy: number) => void
  /** 끌다가 손을 떼면 부른다. velocity는 뗄 때의 속도(px/ms, 아래가 +) */
  onDragEnd: (dy: number, velocity: number) => void
  /** true를 돌려주면 그 자리에서 시작한 손동작은 무시한다 */
  ignore?: (target: Element) => boolean
}

/**
 * 위아래로 끄는 손동작. 홈 휠과 바텀시트가 같이 쓴다. 돌려받은 값을 요소에 그대로 펼치고 touch-none을 같이 준다.
 *
 * 터치는 touchstart/move/end로 받고 포인터 이벤트는 마우스에만 쓴다.
 * 홈 카드 덱에서 포인터 이벤트로 받은 터치가 아이폰 실기기에서 끊겼던 문제(12/19 빌드 15·16) 때문이다.
 */
export function useVerticalDrag({ onDrag, onDragEnd, ignore }: VerticalDragOptions) {
  const gesture = useRef<Gesture>(undefined)
  // 끌기로 끝난 손동작은 탭(클릭)으로 처리하지 않는다
  const suppressClick = useRef(false)

  const begin = (y: number, t: number, target: EventTarget) => {
    suppressClick.current = false
    if (target instanceof Element && ignore?.(target)) return
    gesture.current = { startY: y, y, t, velocity: 0, dragging: false }
  }

  const move = (y: number, t: number) => {
    const current = gesture.current
    if (!current) return
    const elapsed = t - current.t
    // 마지막 한 번의 흔들림에 튀지 않게 직전 속도와 섞는다
    if (elapsed > 0) current.velocity = 0.6 * ((y - current.y) / elapsed) + 0.4 * current.velocity
    current.y = y
    current.t = t
    const dy = y - current.startY
    if (!current.dragging && Math.abs(dy) < DRAG_START) return
    current.dragging = true
    onDrag(dy)
  }

  const end = (t: number) => {
    const current = gesture.current
    gesture.current = undefined
    if (!current?.dragging) return
    suppressClick.current = true
    onDragEnd(current.y - current.startY, t - current.t > REST_MS ? 0 : current.velocity)
  }

  const isMouse = (event: PointerEvent) => event.pointerType === 'mouse'

  return {
    onTouchStart: (event: TouchEvent) => {
      const touch = event.touches[0]
      if (event.touches.length === 1 && touch) begin(touch.clientY, event.timeStamp, event.target)
    },
    onTouchMove: (event: TouchEvent) => {
      const touch = event.touches[0]
      if (touch) move(touch.clientY, event.timeStamp)
    },
    onTouchEnd: (event: TouchEvent) => end(event.timeStamp),
    onTouchCancel: (event: TouchEvent) => end(event.timeStamp),
    onPointerDown: (event: PointerEvent) => {
      if (isMouse(event) && event.button === 0) begin(event.clientY, event.timeStamp, event.target)
    },
    onPointerMove: (event: PointerEvent) => {
      if (isMouse(event)) move(event.clientY, event.timeStamp)
    },
    onPointerUp: (event: PointerEvent) => {
      if (isMouse(event)) end(event.timeStamp)
    },
    onPointerLeave: (event: PointerEvent) => {
      if (isMouse(event)) end(event.timeStamp)
    },
    onClickCapture: (event: MouseEvent) => {
      if (!suppressClick.current) return
      suppressClick.current = false
      event.preventDefault()
      event.stopPropagation()
    },
  }
}
