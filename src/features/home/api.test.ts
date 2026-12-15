import { beforeEach, expect, it, vi } from 'vitest'
import { fetchKeywordRankings } from './api'

const request = vi.hoisted(() => vi.fn())
vi.mock('@/features/account/public', () => ({ contentRequest: request }))

beforeEach(() => {
  request.mockReset()
})

it('분야별 인기 키워드를 관심 분야 이름의 탭으로 바꾼다', async () => {
  request.mockResolvedValue({
    date: '2026-12-16',
    categories: [
      { categoryId: 18, keywords: ['MCP', 'AI 에이전트'] },
      { categoryId: 5, keywords: ['두쫀쿠'] },
    ],
  })

  await expect(fetchKeywordRankings()).resolves.toEqual([
    { field: '개발 · AI 도구', keywords: ['MCP', 'AI 에이전트'] },
    { field: '음식', keywords: ['두쫀쿠'] },
  ])
  expect(request).toHaveBeenCalledWith('/trend-ideas/popular-keywords')
})

it('대응표에 없는 분야와 키워드가 빈 분야는 탭에서 뺀다', async () => {
  request.mockResolvedValue({
    date: '2026-12-16',
    categories: [
      { categoryId: 99, keywords: ['모르는 분야'] },
      { categoryId: 5, keywords: [] },
      { categoryId: 18, keywords: ['MCP'] },
    ],
  })

  expect(await fetchKeywordRankings()).toEqual([{ field: '개발 · AI 도구', keywords: ['MCP'] }])
})
