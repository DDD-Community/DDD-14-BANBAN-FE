import { fireEvent, render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { CoverImage } from './parts'

it('서버 사진을 못 불러오면 내장 사진으로 바꾼다', () => {
  const { container } = render(<CoverImage src="https://remote/a.jpg" fallback="/local.webp" />)
  const img = container.querySelector('img')!
  expect(img).toHaveAttribute('src', 'https://remote/a.jpg')
  fireEvent.error(img)
  expect(img).toHaveAttribute('src', '/local.webp')
})
