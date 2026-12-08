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

describe('Button 아이콘·너비', () => {
  it('아이콘은 이름으로 넘기고 장식으로 숨긴다', () => {
    const { container } = renderWithProviders(<Button leftIcon="kakao">카카오로 시작하기</Button>)

    expect(screen.getByRole('button', { name: '카카오로 시작하기' })).toBeInTheDocument()
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('기본은 부모 너비를 채우고, fullWidth={false}면 내용만큼만 차지한다', () => {
    renderWithProviders(
      <>
        <Button>가득</Button>
        <Button fullWidth={false}>내용만큼</Button>
      </>,
    )

    expect(screen.getByRole('button', { name: '가득' })).toHaveClass('w-full')
    expect(screen.getByRole('button', { name: '내용만큼' })).toHaveClass('w-auto')
  })
})
