/** 홈 카드 덱 치수(px). 지금 카드 261 + 간격 12, 좌우 여백 20 */
const DECK = { card: 261, gap: 12, inset: 20 } as const

/**
 * index번째 카드를 보여 줄 때 카드 줄을 왼쪽으로 옮길 거리.
 * 첫 카드는 왼쪽, 마지막 카드는 오른쪽 끝, 사이 카드는 화면 가운데에 맞춘다.
 */
export function deckOffset(index: number, count: number, width: number) {
  const total = DECK.inset * 2 + count * DECK.card + (count - 1) * DECK.gap
  const max = Math.max(total - width, 0)
  if (index <= 0) return 0
  if (index >= count - 1) return max
  const center = DECK.inset + index * (DECK.card + DECK.gap) + DECK.card / 2
  return Math.min(Math.max(center - width / 2, 0), max)
}

/** 손을 뗐을 때 갈 카드. 조금만 밀어도(48px) 또는 빠르게 튕기면 한 장 넘긴다 */
export function nextDeckIndex(current: number, dx: number, velocity: number, count: number) {
  const step = dx < -48 || velocity < -0.35 ? 1 : dx > 48 || velocity > 0.35 ? -1 : 0
  return Math.min(Math.max(current + step, 0), count - 1)
}
