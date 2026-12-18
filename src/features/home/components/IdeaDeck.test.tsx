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

function setup() {
  const onToggleSave = vi.fn()
  const utils = renderWithProviders(
    <IdeaDeck ideas={ideas} getHref={(idea) => `/ideas/${idea.id}`} onToggleSave={onToggleSave} />,
  )
  return { ...utils, onToggleSave }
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

  it('옆으로 밀면 다음 카드로 넘어가고 마지막 카드에서 멈춘다', () => {
    setup()
    expect(screen.getByRole('img', { name: '3장 중 1번째' })).toBeInTheDocument()
    const viewport = screen.getByRole('list', { name: '오늘의 아이디어' }).parentElement!
    const swipe = (dx: number) => {
      fireEvent.pointerDown(viewport, { pointerId: 1, clientX: 300, clientY: 100 })
      fireEvent.pointerMove(viewport, { pointerId: 1, clientX: 300 + dx / 2, clientY: 102 })
      fireEvent.pointerUp(viewport, { pointerId: 1, clientX: 300 + dx, clientY: 102 })
    }

    swipe(-120)
    expect(screen.getByRole('img', { name: '3장 중 2번째' })).toBeInTheDocument()
    swipe(-120)
    expect(screen.getByRole('img', { name: '3장 중 3번째' })).toBeInTheDocument()
    // 마지막 카드에서 더 밀어도 3번째에 머문다(12/18 실기기에서 2번째로 되돌아가던 문제)
    swipe(-120)
    expect(screen.getByRole('img', { name: '3장 중 3번째' })).toBeInTheDocument()
    swipe(120)
    expect(screen.getByRole('img', { name: '3장 중 2번째' })).toBeInTheDocument()
  })

  it('터치 중 안쪽 요소가 포인터를 놓쳐도 넘기기를 이어 간다', () => {
    setup()
    const list = screen.getByRole('list', { name: '오늘의 아이디어' })
    const viewport = list.parentElement!
    const card = screen.getAllByRole('article')[0]!
    // 터치는 처음 닿은 카드가 포인터를 잡고 있다가 덱으로 옮겨지면서 카드에 lostpointercapture가 생긴다
    fireEvent.pointerDown(card, { pointerId: 1, clientX: 300, clientY: 100 })
    fireEvent.pointerMove(card, { pointerId: 1, clientX: 280, clientY: 101 })
    fireEvent.lostPointerCapture(card, { pointerId: 1 })
    fireEvent.pointerMove(viewport, { pointerId: 1, clientX: 200, clientY: 101 })
    // 손을 떼기 전까지 카드 줄이 손가락을 따라온다
    expect(list.style.transform).toBe('translateX(-100px)')
    fireEvent.pointerUp(viewport, { pointerId: 1, clientX: 180, clientY: 101 })
    expect(screen.getByRole('img', { name: '3장 중 2번째' })).toBeInTheDocument()
  })

  it('세로로 움직인 손동작은 카드를 넘기지 않는다', () => {
    setup()
    const viewport = screen.getByRole('list', { name: '오늘의 아이디어' }).parentElement!
    fireEvent.pointerDown(viewport, { pointerId: 1, clientX: 300, clientY: 100 })
    fireEvent.pointerMove(viewport, { pointerId: 1, clientX: 290, clientY: 180 })
    fireEvent.pointerUp(viewport, { pointerId: 1, clientX: 250, clientY: 260 })
    expect(screen.getByRole('img', { name: '3장 중 1번째' })).toBeInTheDocument()
  })
})
