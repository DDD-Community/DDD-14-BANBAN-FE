import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { devAiCardNews, foodCardNews, sportsCardNews, type IdeaCard } from '@/features/cardnews'
import { renderWithProviders } from '@/shared/test/render'
import { IdeaDeck } from './IdeaDeck'

const ideas: IdeaCard[] = [
  { ...devAiCardNews, saved: false },
  { ...foodCardNews, saved: true },
  { ...sportsCardNews, saved: false },
]

function setup({ initialIndex }: { initialIndex?: number } = {}) {
  const onToggleSave = vi.fn()
  const onIndexChange = vi.fn()
  const utils = renderWithProviders(
    <IdeaDeck
      ideas={ideas}
      getHref={(idea) => `/ideas/${idea.id}`}
      onToggleSave={onToggleSave}
      initialIndex={initialIndex}
      onIndexChange={onIndexChange}
    />,
  )
  return { ...utils, onToggleSave, onIndexChange }
}

describe('IdeaDeck', () => {
  it('카드마다 상세로 가는 링크와 저장 상태를 보여 준다', () => {
    setup()

    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getByRole('link', { name: /MCP 서버 비교 보드/ })).toHaveAttribute(
      'href',
      '/ideas/mcp-board',
    )
    expect(screen.getAllByRole('button', { name: '보관함에서 빼기' })).toHaveLength(1)
  })

  it('저장 버튼을 누르면 그 카드를 넘긴다', async () => {
    const { user, onToggleSave } = setup()

    await user.click(screen.getAllByRole('button', { name: '보관함에 저장' })[0]!)

    expect(onToggleSave).toHaveBeenCalledWith(ideas[0])
  })

  const touchSwipe = (element: Element, dx: number, dy = 2) => {
    fireEvent.touchStart(element, { touches: [{ clientX: 300, clientY: 100 }] })
    fireEvent.touchMove(element, { touches: [{ clientX: 300 + dx / 2, clientY: 100 + dy / 2 }] })
    fireEvent.touchMove(element, { touches: [{ clientX: 300 + dx, clientY: 100 + dy }] })
    fireEvent.touchEnd(element, {
      touches: [],
      changedTouches: [{ clientX: 300 + dx, clientY: 100 + dy }],
    })
  }

  it('손가락으로 밀면 한 장씩 넘어가고 마지막 카드에서 멈춘다', () => {
    const { onIndexChange } = setup()
    expect(screen.getByRole('img', { name: '3장 중 1번째' })).toBeInTheDocument()
    // 터치는 카드 안쪽에서 시작해 덱까지 올라온다
    const card = screen.getAllByRole('article')[0]!

    touchSwipe(card, -120)
    expect(screen.getByRole('img', { name: '3장 중 2번째' })).toBeInTheDocument()
    touchSwipe(card, -120)
    expect(screen.getByRole('img', { name: '3장 중 3번째' })).toBeInTheDocument()
    // 마지막 카드에서 더 밀어도 3번째에 머문다(12/18 실기기에서 2번째로 되돌아가던 문제)
    touchSwipe(card, -120)
    expect(screen.getByRole('img', { name: '3장 중 3번째' })).toBeInTheDocument()
    touchSwipe(card, 120)
    expect(screen.getByRole('img', { name: '3장 중 2번째' })).toBeInTheDocument()
    expect(onIndexChange.mock.calls).toEqual([[1], [2], [1]])
  })

  it('넘기는 동안 카드 줄이 손가락을 따라온다', () => {
    setup()
    const list = screen.getByRole('list', { name: '오늘의 아이디어' })
    fireEvent.touchStart(list, { touches: [{ clientX: 300, clientY: 100 }] })
    fireEvent.touchMove(list, { touches: [{ clientX: 200, clientY: 101 }] })
    expect(list.style.transform).toBe('translateX(-100px)')
  })

  it('세로로 움직인 손동작은 카드를 넘기지 않는다', () => {
    setup()
    touchSwipe(screen.getAllByRole('article')[0]!, -40, 160)
    expect(screen.getByRole('img', { name: '3장 중 1번째' })).toBeInTheDocument()
  })

  it('마우스로 끌어도 넘어간다', () => {
    setup()
    const viewport = screen.getByRole('list', { name: '오늘의 아이디어' }).parentElement!
    const mouse = { pointerType: 'mouse', button: 0 }
    fireEvent.pointerDown(viewport, { ...mouse, clientX: 300, clientY: 100 })
    fireEvent.pointerMove(viewport, { ...mouse, clientX: 240, clientY: 101 })
    fireEvent.pointerUp(viewport, { ...mouse, clientX: 180, clientY: 101 })
    expect(screen.getByRole('img', { name: '3장 중 2번째' })).toBeInTheDocument()
  })

  it('상세에서 돌아오면 보던 카드부터 보여 준다', () => {
    setup({ initialIndex: 2 })
    expect(screen.getByRole('img', { name: '3장 중 3번째' })).toBeInTheDocument()
  })
})
