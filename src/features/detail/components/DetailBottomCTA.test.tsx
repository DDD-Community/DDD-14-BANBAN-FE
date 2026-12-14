import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { DetailBottomCTA } from './DetailBottomCTA'

function setup(saved: boolean) {
  const handlers = { onSave: vi.fn(), onOpenArchive: vi.fn(), onShare: vi.fn() }
  const utils = renderWithProviders(<DetailBottomCTA saved={saved} {...handlers} />)
  return { ...utils, ...handlers }
}

describe('DetailBottomCTA', () => {
  it('저장 전에는 "보관함에 저장"을 누르면 저장한다', async () => {
    const { user, onSave, onOpenArchive } = setup(false)
    await user.click(screen.getByRole('button', { name: '보관함에 저장' }))
    expect(onSave).toHaveBeenCalledOnce()
    expect(onOpenArchive).not.toHaveBeenCalled()
  })

  it('저장 후에는 "보관함에서 보기"를 누르면 보관함으로 이동한다', async () => {
    const { user, onSave, onOpenArchive } = setup(true)
    await user.click(screen.getByRole('button', { name: '보관함에서 보기' }))
    expect(onOpenArchive).toHaveBeenCalledOnce()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('onShare가 있을 때만 공유 버튼을 보여 준다', async () => {
    const { user, onShare, unmount } = setup(false)
    await user.click(screen.getByRole('button', { name: '공유하기' }))
    expect(onShare).toHaveBeenCalledOnce()
    unmount()

    renderWithProviders(<DetailBottomCTA saved={false} onSave={vi.fn()} onOpenArchive={vi.fn()} />)
    expect(screen.queryByRole('button', { name: '공유하기' })).not.toBeInTheDocument()
  })
})
