import { beforeEach, expect, it, vi } from 'vitest'
import { fetchKeywordRankings } from './api'

const request = vi.hoisted(() => vi.fn())
vi.mock('@/features/account/public', () => ({ contentRequest: request }))

beforeEach(() => {
  request.mockReset()
})

const tabs = (keywords: Partial<Record<string, string[]>>) =>
  ['개발 · AI 도구', '게임', '쇼핑 · 패션', '스포츠', '연예', '음식'].map((field) => ({
    field,
    keywords: keywords[field] ?? [],
  }))

it('분야별 인기 키워드를 관심 분야 이름의 탭으로 바꾼다', async () => {
  request.mockResolvedValue({
    date: '2026-12-16',
    categories: [
      { categoryId: 5, keywords: ['두쫀쿠'] },
      { categoryId: 18, keywords: ['MCP', 'AI 에이전트'] },
    ],
  })

  await expect(fetchKeywordRankings()).resolves.toEqual(
    tabs({ '개발 · AI 도구': ['MCP', 'AI 에이전트'], 음식: ['두쫀쿠'] }),
  )
  expect(request).toHaveBeenCalledWith('/trend-ideas/popular-keywords')
})

it('키워드가 없거나 응답에 빠진 분야도 빈 탭으로 두고, 대응표에 없는 분야는 뺀다', async () => {
  request.mockResolvedValue({
    date: '2026-12-16',
    categories: [
      { categoryId: 99, keywords: ['모르는 분야'] },
      { categoryId: 5, keywords: [] },
      { categoryId: 18, keywords: ['MCP'] },
    ],
  })

  expect(await fetchKeywordRankings()).toEqual(tabs({ '개발 · AI 도구': ['MCP'] }))
})
