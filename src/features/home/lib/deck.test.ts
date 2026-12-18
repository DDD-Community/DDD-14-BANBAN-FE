import { describe, expect, it } from 'vitest'
import { deckOffset, nextDeckIndex } from './deck'

describe('deckOffset', () => {
  it('첫 카드는 왼쪽, 사이 카드는 가운데, 마지막 카드는 오른쪽 끝에 맞춘다', () => {
    // 393px 화면, 카드 3장: 전체 847px
    expect(deckOffset(0, 3, 393)).toBe(0)
    expect(deckOffset(1, 3, 393)).toBe(227)
    expect(deckOffset(2, 3, 393)).toBe(454)
  })

  it('카드가 한 장이면 옮기지 않는다', () => {
    expect(deckOffset(0, 1, 393)).toBe(0)
  })
})

describe('nextDeckIndex', () => {
  it('충분히 밀거나 빠르게 튕기면 한 장 넘기고, 끝에서는 멈춘다', () => {
    expect(nextDeckIndex(1, -60, 0, 3)).toBe(2)
    expect(nextDeckIndex(1, -10, -0.8, 3)).toBe(2)
    expect(nextDeckIndex(1, 60, 0, 3)).toBe(0)
    expect(nextDeckIndex(1, -10, -0.1, 3)).toBe(1)
    expect(nextDeckIndex(2, -200, -2, 3)).toBe(2)
    expect(nextDeckIndex(0, 200, 2, 3)).toBe(0)
  })
})
