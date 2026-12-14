import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { ViewToggle } from './ViewToggle'

describe('ViewToggle', () => {
  it('선택한 보기 방식이 눌린 상태로 표시된다', () => {
    renderWithProviders(<ViewToggle value="flip" onValueChange={vi.fn()} />)

    expect(screen.getByRole('radio', { name: '넘겨보기' })).toBeChecked()
    expect(screen.getByRole('radio', { name: '펼쳐보기' })).not.toBeChecked()
  })

  it('다른 쪽을 누르면 그 값으로 바뀐다', async () => {
    const onValueChange = vi.fn()
    const { user } = renderWithProviders(<ViewToggle value="flip" onValueChange={onValueChange} />)

    await user.click(screen.getByRole('radio', { name: '펼쳐보기' }))

    expect(onValueChange).toHaveBeenCalledWith('spread')
  })

  it('이미 선택된 쪽을 다시 눌러도 선택이 풀리지 않는다', async () => {
    const onValueChange = vi.fn()
    const { user } = renderWithProviders(<ViewToggle value="flip" onValueChange={onValueChange} />)

    await user.click(screen.getByRole('radio', { name: '넘겨보기' }))

    expect(onValueChange).not.toHaveBeenCalled()
  })
})
