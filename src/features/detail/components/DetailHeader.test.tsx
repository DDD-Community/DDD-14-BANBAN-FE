import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { DetailHeader } from './DetailHeader'

function setup(saved = false) {
  const handlers = {
    onBack: vi.fn(),
    onToggleSave: vi.fn(),
    onShare: vi.fn(),
    onViewModeChange: vi.fn(),
  }
  const utils = renderWithProviders(<DetailHeader viewMode="spread" saved={saved} {...handlers} />)
  return { ...utils, ...handlers }
}

describe('DetailHeader', () => {
  it('뒤로 가기·저장·공유·보기 방식 전환을 각각 알린다', async () => {
    const { user, onBack, onToggleSave, onShare, onViewModeChange } = setup()

    await user.click(screen.getByRole('button', { name: '뒤로 가기' }))
    await user.click(screen.getByRole('button', { name: '보관함에 저장' }))
    await user.click(screen.getByRole('button', { name: '공유하기' }))
    await user.click(screen.getByRole('radio', { name: '넘겨보기' }))

    expect(onBack).toHaveBeenCalledOnce()
    expect(onToggleSave).toHaveBeenCalledOnce()
    expect(onShare).toHaveBeenCalledOnce()
    expect(onViewModeChange).toHaveBeenCalledWith('flip')
  })

  it('저장된 상태면 버튼 이름과 눌림 상태가 바뀐다', () => {
    setup(true)

    expect(screen.getByRole('button', { name: '보관함에서 빼기' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('onShare가 없으면 공유 버튼을 숨긴다', () => {
    renderWithProviders(
      <DetailHeader
        viewMode="spread"
        saved={false}
        onBack={vi.fn()}
        onToggleSave={vi.fn()}
        onViewModeChange={vi.fn()}
      />,
    )

    expect(screen.queryByRole('button', { name: '공유하기' })).not.toBeInTheDocument()
  })
})
