import { useEffect, useEffectEvent, type CSSProperties } from 'react'

/** 점이 퍼져 화면을 다 덮을 때까지 걸리는 시간. --animate-bloom과 같다 */
const COVER_MS = 650
/** 피그마 '점 확장' 화면의 라임 원 지름(px) */
const DIAMETER = 298

interface BloomProps {
  /** 고른 점의 가운데(화면 좌표) */
  x: number
  y: number
  onCovered: () => void
}

/**
 * 피그마 '제안) flow-idea-detail'의 1~3단계. 고른 점이 연한 후광과 함께 퍼져 화면을 라임으로 덮는다.
 * 덮인 화면은 상세가 이어받아 걷어 낸다(DetailScreen의 bloomed).
 */
export function Bloom({ x, y, onCovered }: BloomProps) {
  const covered = useEffectEvent(onCovered)
  useEffect(() => {
    const timer = setTimeout(covered, COVER_MS)
    return () => clearTimeout(timer)
  }, [])

  // 가장 먼 모서리까지 덮는 크기
  const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))

  return (
    <div aria-hidden className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 animate-bloom-backdrop bg-white" />
      <div
        className="absolute size-0 animate-bloom will-change-transform"
        style={{ left: x, top: y, '--bloom-cover': (reach / DIAMETER) * 2 } as CSSProperties}
      >
        <span className="absolute size-[545px] -translate-1/2 rounded-full bg-lime/35" />
        <span className="absolute size-[298px] -translate-1/2 rounded-full bg-lime" />
      </div>
    </div>
  )
}
