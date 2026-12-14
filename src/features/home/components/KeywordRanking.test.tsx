import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { KeywordRanking } from './KeywordRanking'

function ranks() {
  return within(screen.getByRole('list', { name: '실시간 키워드 순위' }))
    .getAllByRole('listitem')
    .map((item) => item.textContent)
}

describe('KeywordRanking', () => {
  it('받은 순서대로 1위부터 번호를 붙인다', () => {
    renderWithProviders(<KeywordRanking keywords={['AI 안경', 'GTA 6']} />)

    expect(ranks()).toEqual(['1AI 안경', '2GTA 6'])
  })

  it('순서가 바뀌면 번호도 새 순서를 따른다', () => {
    const { rerender } = renderWithProviders(<KeywordRanking keywords={['AI 안경', 'GTA 6']} />)

    rerender(<KeywordRanking keywords={['GTA 6', 'AI 안경']} />)

    expect(ranks()).toEqual(['1GTA 6', '2AI 안경'])
  })
})
