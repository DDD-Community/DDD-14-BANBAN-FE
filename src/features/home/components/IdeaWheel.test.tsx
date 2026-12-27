import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { IdeaSummary } from '@/features/idea'
import { renderWithProviders } from '@/shared/test/render'
import { IdeaWheel } from './IdeaWheel'

const idea = (name: string, date: string): IdeaSummary => ({
  id: name,
  date,
  keyword: `${name} 키워드`,
  name,
  description: '',
  solution: '',
})

const ideas = [
  idea('특별관 비교', '2026-12-27'),
  idea('시세 비교', '2026-12-27'),
  idea('마켓 지도', '2026-12-26'),
]

function setup(initialIndex?: number) {
  const onIndexChange = vi.fn()
  const onSettle = vi.fn()
  const utils = renderWithProviders(
    <IdeaWheel
      ideas={ideas}
      initialIndex={initialIndex}
      onIndexChange={onIndexChange}
      onSettle={onSettle}
    />,
  )
  const wheel = screen.getByRole('listbox', { name: '아이디어' })
  return { ...utils, wheel, onIndexChange, onSettle }
}

const selected = () => screen.getByRole('option', { selected: true })

const touchAt = (clientY: number) => ({ touches: [{ clientX: 200, clientY }] })

/** 튕기기로 보지 않게 잠깐 멈췄다가 손을 뗀다 */
function release(element: Element) {
  const end = new TouchEvent('touchend', { bubbles: true, cancelable: true })
  Object.defineProperty(end, 'timeStamp', { value: Number.MAX_SAFE_INTEGER })
  fireEvent(element, end)
}

describe('IdeaWheel', () => {
  it('날짜별로 묶어 보여 주고, 날짜는 고를 수 없다', () => {
    setup()

    expect(screen.getByRole('group', { name: '12월 27일' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: '12월 26일' })).toBeInTheDocument()
    expect(screen.getAllByRole('option')).toHaveLength(3)
    expect(selected()).toHaveTextContent('특별관 비교')
  })

  it('보이는 아이디어를 누르면 그 아이디어를 고른다', async () => {
    const { user, onIndexChange, onSettle } = setup()

    await user.click(screen.getByRole('option', { name: /시세 비교/ }))

    expect(selected()).toHaveTextContent('시세 비교')
    expect(onIndexChange).toHaveBeenLastCalledWith(1)
    expect(onSettle).toHaveBeenLastCalledWith(1)
  })

  it('위아래 빈 곳을 누르면 이전·다음으로 넘기고, 가운데는 그대로 둔다', () => {
    const { wheel, onSettle } = setup()
    vi.spyOn(wheel, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 393, 500))

    fireEvent.click(wheel, { clientY: 250 })
    expect(onSettle).not.toHaveBeenCalled()
    fireEvent.click(wheel, { clientY: 400 })
    expect(selected()).toHaveTextContent('시세 비교')
    fireEvent.click(wheel, { clientY: 100 })
    expect(selected()).toHaveTextContent('특별관 비교')
  })

  it('위로 끌면 다음 아이디어로 넘어가고, 끄는 동안 바뀐 아이디어를 알린다', () => {
    const { wheel, onIndexChange, onSettle } = setup()

    fireEvent.touchStart(wheel, touchAt(400))
    fireEvent.touchMove(wheel, touchAt(320))
    expect(onIndexChange).toHaveBeenLastCalledWith(1)
    expect(onSettle).not.toHaveBeenCalled()

    release(wheel)
    expect(onSettle).toHaveBeenLastCalledWith(1)
  })

  it('아이디어 위에서 끌다가 놓아도 그 아이디어를 누른 것으로 보지 않는다', () => {
    const { onSettle } = setup()
    const far = screen.getByRole('option', { name: /마켓 지도/ })

    fireEvent.touchStart(far, touchAt(400))
    fireEvent.touchMove(far, touchAt(310))
    release(far)
    fireEvent.click(far)

    expect(selected()).toHaveTextContent('시세 비교')
    expect(onSettle).toHaveBeenCalledOnce()
  })

  it('방향키로 고르고, 처음과 마지막에서 멈춘다', async () => {
    const { user, wheel } = setup(1)
    wheel.focus()

    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(selected()).toHaveTextContent('마켓 지도')
    expect(wheel).toHaveAttribute('aria-activedescendant', selected().id)

    await user.keyboard('{Home}{ArrowUp}')
    expect(selected()).toHaveTextContent('특별관 비교')
  })
})
