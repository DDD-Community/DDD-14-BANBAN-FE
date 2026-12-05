import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { Button } from './Button'

describe('Button', () => {
  it('누르면 onClick이 실행된다', async () => {
    const onClick = vi.fn()
    const { user } = renderWithProviders(<Button onClick={onClick}>다음</Button>)

    await user.click(screen.getByRole('button', { name: '다음' }))

    expect(onClick).toHaveBeenCalledOnce()
  })

  it('disabled면 눌러도 실행되지 않는다', async () => {
    const onClick = vi.fn()
    const { user } = renderWithProviders(
      <Button disabled onClick={onClick}>
        다음
      </Button>,
    )

    await user.click(screen.getByRole('button', { name: '다음' }))

    expect(onClick).not.toHaveBeenCalled()
  })

  it('form 안에서 실수로 제출되지 않도록 기본 type은 button이다', () => {
    renderWithProviders(<Button>다음</Button>)

    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })

  it('asChild면 넘긴 요소에 버튼 스타일을 입힌다', () => {
    renderWithProviders(
      <Button asChild>
        <a href="/archive">보관함</a>
      </Button>,
    )

    expect(screen.getByRole('link', { name: '보관함' })).toHaveClass('bg-lime')
  })
})
