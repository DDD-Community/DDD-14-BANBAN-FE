import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { Header } from './Header'

describe('Header', () => {
  it('뒤로 가기를 누르면 onBack이 실행된다', async () => {
    const onBack = vi.fn()
    const { user } = renderWithProviders(<Header title="제목" onBack={onBack} />)

    await user.click(screen.getByRole('button', { name: '뒤로 가기' }))

    expect(onBack).toHaveBeenCalledOnce()
  })

  it('onBack이 없으면 뒤로 가기 버튼을 그리지 않는다', () => {
    renderWithProviders(<Header title="제목" />)

    expect(screen.queryByRole('button', { name: '뒤로 가기' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '제목' })).toBeInTheDocument()
  })

  it('backIcon="close"면 같은 자리에 닫기 버튼을 그린다', async () => {
    const onBack = vi.fn()
    const { user } = renderWithProviders(<Header title="" onBack={onBack} backIcon="close" />)

    await user.click(screen.getByRole('button', { name: '닫기' }))

    expect(onBack).toHaveBeenCalledOnce()
    expect(screen.queryByRole('button', { name: '뒤로 가기' })).not.toBeInTheDocument()
  })
})
