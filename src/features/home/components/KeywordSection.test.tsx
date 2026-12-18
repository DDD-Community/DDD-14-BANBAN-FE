import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { KeywordSection } from './KeywordSection'

const rankings = [
  {
    field: '게임',
    keywords: ['AI 안경', 'GTA 6', '오픈소스 LLM', '숏폼 커머스', 'AI 에이전트', '6위'],
  },
  { field: '음식', keywords: ['두쫀쿠', '말차 디저트'] },
]

// 한국 시간 12/13 19:30
const aggregatedAt = '2026-12-13T10:30:00Z'

const rows = () =>
  within(screen.getByRole('list', { name: '실시간 키워드 순위' }))
    .getAllByRole('listitem')
    .map((row) => row.textContent)

describe('KeywordSection', () => {
  it('첫 번째 분야의 순위를 5위까지만 보여 준다', () => {
    renderWithProviders(<KeywordSection rankings={rankings} aggregatedAt={aggregatedAt} />)

    expect(screen.getByRole('button', { name: '게임' })).toHaveAttribute('aria-pressed', 'true')
    expect(rows()).toEqual(['1AI 안경', '2GTA 6', '3오픈소스 LLM', '4숏폼 커머스', '5AI 에이전트'])
  })

  it('분야 탭을 누르면 그 분야 순위로 바뀐다', async () => {
    const { user } = renderWithProviders(
      <KeywordSection rankings={rankings} aggregatedAt={aggregatedAt} />,
    )

    await user.click(screen.getByRole('button', { name: '음식' }))

    expect(screen.getByRole('button', { name: '음식' })).toHaveAttribute('aria-pressed', 'true')
    expect(rows()).toEqual(['1두쫀쿠', '2말차 디저트'])
  })

  it('제목 옆에 집계 시각을 24시간제로 보여 준다', () => {
    renderWithProviders(<KeywordSection rankings={rankings} aggregatedAt={aggregatedAt} />)

    expect(screen.getByText('12/13 19:30 기준')).toHaveAttribute('datetime', aggregatedAt)
  })
})
