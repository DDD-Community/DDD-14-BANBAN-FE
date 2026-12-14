import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { useSnapIndex } from './useSnapIndex'

function Slides() {
  const { listRef, index, onScroll, scrollToIndex } = useSnapIndex(4, () => 100)
  return (
    <>
      <ul ref={listRef} aria-label="장" onScroll={onScroll} />
      <p>{index}</p>
      <button type="button" onClick={() => scrollToIndex(index + 1)}>
        다음
      </button>
    </>
  )
}

describe('useSnapIndex', () => {
  it('스크롤한 거리로 지금 번호를 계산한다', () => {
    renderWithProviders(<Slides />)

    fireEvent.scroll(screen.getByRole('list'), { target: { scrollLeft: 260 } })

    expect(screen.getByText('3')).toBeInTheDocument()
  })

  it('버튼으로 옮기는 도중 지나가는 위치 때문에 번호가 되돌아가지 않는다', async () => {
    const { user } = renderWithProviders(<Slides />)
    const list = screen.getByRole('list')

    await user.click(screen.getByRole('button', { name: '다음' }))
    // 부드러운 스크롤이 아직 0 근처를 지나는 중
    fireEvent.scroll(list, { target: { scrollLeft: 20 } })
    expect(screen.getByText('1')).toBeInTheDocument()

    // 그 사이 한 번 더 누르면 1 → 2
    await user.click(screen.getByRole('button', { name: '다음' }))
    expect(screen.getByText('2')).toBeInTheDocument()
  })
})
