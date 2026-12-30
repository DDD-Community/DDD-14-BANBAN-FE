import { describe, expect, it } from 'vitest'
import type { IdeaSummary } from '@/features/idea'
import { angleAt, nearestIdea, opacityAt, settleIdea, toWheelDays, widthInEm } from './wheel'

const idea = (id: string, date: string): IdeaSummary => ({
  id,
  date,
  keyword: id,
  name: id,
  description: '',
  solution: '',
})

describe('toWheelDays', () => {
  it('날짜가 바뀔 때마다 날짜 칸을 한 줄 넣는다', () => {
    const days = toWheelDays([
      idea('a', '2026-12-27'),
      idea('b', '2026-12-27'),
      idea('c', '2026-12-26'),
    ])

    expect(days.map(({ date, row }) => [date, row])).toEqual([
      ['2026-12-27', 0],
      ['2026-12-26', 3],
    ])
    expect(days.flatMap((day) => day.ideas.map(({ index, row }) => [index, row]))).toEqual([
      [0, 1],
      [1, 2],
      [2, 4],
    ])
  })
})

describe('칸 위치', () => {
  it('칸 사이에서는 각도를 이어서 계산하고, 세 칸보다 먼 곳은 끝에 모은다', () => {
    expect(angleAt(0)).toBe(0)
    expect(angleAt(1)).toBe(19.1)
    expect(angleAt(0.5)).toBeCloseTo(9.55)
    expect(angleAt(-1.5)).toBeCloseTo(-26.85)
    expect(angleAt(9)).toBe(56.5)
    expect(angleAt(-9)).toBe(-56.2)
  })

  it('두 칸까지 보이고 세 칸째에서 사라진다', () => {
    expect(opacityAt(-2)).toBe(1)
    expect(opacityAt(2.5)).toBe(0.5)
    expect(opacityAt(3)).toBe(0)
    expect(opacityAt(10)).toBe(0)
  })
})

describe('settleIdea', () => {
  // 0줄과 3줄은 날짜 칸
  const rows = [1, 2, 4, 5]

  it('놓은 곳에서 가장 가까운 아이디어를 고르고 날짜 칸은 건너뛴다', () => {
    expect(nearestIdea(rows, 0)).toBe(0)
    expect(nearestIdea(rows, 3.2)).toBe(2)
    expect(settleIdea(rows, 1, 1.9, 0)).toBe(1)
  })

  it('조금만 끌어도 넘기고, 살짝 건드린 것은 제자리로 돌아간다', () => {
    expect(settleIdea(rows, 1, 1.3, 0)).toBe(1)
    expect(settleIdea(rows, 1, 1.1, 0)).toBe(0)
  })

  it('빠르게 튕기면 여러 칸을 넘어간다', () => {
    expect(settleIdea(rows, 1, 1.2, 0.004)).toBe(1)
    expect(settleIdea(rows, 1, 2, 0.02)).toBe(3)
  })

  it('처음과 마지막에서 멈추고 반복하지 않는다', () => {
    expect(settleIdea(rows, 1, 0.4, -0.02)).toBe(0)
    expect(settleIdea(rows, 5, 5.6, 0.02)).toBe(3)
  })

  it('움직이는 중에 잡았다가 그대로 놓으면 가까운 쪽으로 간다', () => {
    expect(settleIdea(rows, 1.7, 1.75, 0)).toBe(1)
    expect(settleIdea(rows, 1.3, 1.25, 0)).toBe(0)
  })
})

it('글자 폭은 한글과 띄어쓰기, 영문을 따로 센다', () => {
  // 피그마에서 28px '특별관 비교 서비스'의 폭은 200px
  expect(widthInEm('특별관 비교 서비스') * 28).toBeCloseTo(200, -1)
  expect(widthInEm('PC')).toBeLessThan(widthInEm('사양'))
})
