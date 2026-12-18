import { act, fireEvent, screen } from '@testing-library/react'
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

  it('넘기기가 멈춘 뒤에 인디케이터가 따라간다', () => {
    vi.useFakeTimers()
    setup()
    expect(screen.getByRole('img', { name: '3장 중 1번째' })).toBeInTheDocument()

    const list = screen.getByRole('list', { name: '오늘의 아이디어' })
    // 393px 화면에서 2번째 카드가 가운데에 멈추는 위치(20 + 273 + 130.5 - 196.5)
    fireEvent.scroll(list, { target: { scrollLeft: 227 } })
    // 넘기는 도중에는 그대로 둔다(iOS에서 스냅이 되돌아가지 않게)
    expect(screen.getByRole('img', { name: '3장 중 1번째' })).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(150)
    })
    expect(screen.getByRole('img', { name: '3장 중 2번째' })).toBeInTheDocument()

    // 마지막 카드는 끝에 붙어서 멈추므로 한 칸이 다 안 넘어가도 마지막으로 본다
    fireEvent.scroll(list, { target: { scrollLeft: 454 } })
    act(() => {
      vi.advanceTimersByTime(150)
    })
    expect(screen.getByRole('img', { name: '3장 중 3번째' })).toBeInTheDocument()
    vi.useRealTimers()
  })
})
