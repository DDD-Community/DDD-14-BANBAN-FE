import { act, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { NextIdeaCountdown } from './NextIdeaCountdown'

describe('NextIdeaCountdown', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-24T00:47:20+09:00'))
  })
  afterEach(() => vi.useRealTimers())

  it('남은 시간을 1초마다 줄여서 보여 준다', () => {
    renderWithProviders(<NextIdeaCountdown target="2026-11-25T00:00:00+09:00" />)
    expect(screen.getByText('23:12:40')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getByText('23:12:39')).toBeInTheDocument()
  })

  it('0초가 되면 onEnd를 한 번만 부른다', () => {
    const onEnd = vi.fn()
    renderWithProviders(<NextIdeaCountdown target="2026-11-24T00:47:22+09:00" onEnd={onEnd} />)

    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(onEnd).toHaveBeenCalledTimes(1)
    expect(screen.getByText('00:00:00')).toBeInTheDocument()
  })
})
