import { useEffect, useRef, useState } from 'react'

/** 확정 디자인의 휠 전환: 0.4초, ease-out */
const DURATION_MS = 400

const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

/**
 * 휠의 지금 위치. glide는 목표까지 부드럽게, jump는 바로 옮긴다.
 * CSS transition과 달리 움직이는 중에도 지금 위치를 알 수 있어, 도중에 잡아도 휠이 튀지 않는다.
 */
export function useGlide(initial: number) {
  const [position, setPosition] = useState(initial)
  const latest = useRef(initial)
  const frame = useRef(0)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const jump = (next: number) => {
    cancelAnimationFrame(frame.current)
    latest.current = next
    setPosition(next)
  }

  const glide = (target: number) => {
    const from = latest.current
    if (from === target || prefersReducedMotion()) return jump(target)
    cancelAnimationFrame(frame.current)
    let startedAt: number | undefined
    const step = (now: number) => {
      startedAt ??= now
      const progress = Math.min((now - startedAt) / DURATION_MS, 1)
      latest.current = from + (target - from) * (1 - (1 - progress) ** 3)
      setPosition(latest.current)
      if (progress < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }

  return { position, current: () => latest.current, jump, glide }
}
