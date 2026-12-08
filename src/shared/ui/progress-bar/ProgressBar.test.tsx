import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { ProgressBar } from './ProgressBar'

describe('ProgressBar', () => {
  it('몇 장 중 몇 번째인지 스크린 리더에 알린다', () => {
    renderWithProviders(<ProgressBar total={4} current={2} />)

    const bar = screen.getByRole('progressbar', { name: '카드뉴스 진행' })
    expect(bar).toHaveAttribute('aria-valuenow', '2')
    expect(bar).toHaveAttribute('aria-valuetext', '4장 중 2번째')
  })
})
