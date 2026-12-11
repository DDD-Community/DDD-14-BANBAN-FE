import { expect, it } from 'vitest'
import type { CardResponse } from '@/shared/api/ideas-contract'
import { parseIdeaId, toCardNews } from './response'

const card: CardResponse = {
  keyword: 'MCP',
  searchVolume: 2350,
  increasePercentage: 33,
  aiAnalysis: {
    rank: 2,
    background: '새 서버가 매일 나온다',
    reactions: '비교가 어렵다',
    painPoints: '검색 비용',
    idea: 'MCP 서버 비교 보드',
    targetCustomer: '개발자',
    coreFeatures: ['비교 표'],
  },
  sources: [
    { type: 'GeekNews', title: '관련 글', excerpt: '사용 후기', url: 'https://example.com/post' },
    { type: 'Unknown', title: '링크 오류', url: 'javascript:example' },
  ],
}

it('카드의 식별자와 실제 응답 내용을 화면 모델에 연결한다', () => {
  const result = toCardNews(
    card,
    { categoryId: 18, date: '2026-12-01', categoryName: 'Technology' },
    'dev-ai',
  )

  expect(parseIdeaId(result.id)).toEqual({ categoryId: 18, date: '2026-12-01', rank: 2 })
  expect(result).toMatchObject({
    keyword: '#MCP',
    categoryName: 'Technology',
    title: 'MCP 서버 비교 보드',
    ideaName: 'MCP 서버 비교 보드',
    hook: '',
    whyNow: { value: '2,350', description: '새 서버가 매일 나온다', conclusion: '검색 비용' },
    reactions: {
      headline: '비교가 어렵다',
      posts: [{ text: '사용 후기', source: 'GeekNews', date: '', url: 'https://example.com/post' }],
    },
    actionPlan: { target: '개발자', steps: [{ title: '비교 표', description: '' }], estimate: '' },
  })
  expect(result.coverImage).toBeUndefined()
})

it('존재하지 않는 날짜와 부적합한 순위를 식별자로 받지 않는다', () => {
  expect(parseIdeaId('18-2026-02-30-2')).toBeUndefined()
  expect(parseIdeaId('18-2026-12-01-0')).toBeUndefined()
  expect(parseIdeaId('mcp-board')).toBeUndefined()
})

it('분석과 출처의 표시 필드가 비어 있으면 키워드를 제목으로 표시한다', () => {
  const result = toCardNews(
    { keyword: 'MCP', aiAnalysis: { rank: 1 } },
    {
      categoryId: 18,
      date: '2026-12-01',
      categoryName: 'Technology',
    },
    'dev-ai',
  )
  expect(result.title).toBe('MCP')
  expect(result.reactions.posts).toEqual([])
  expect(result.whyNow.value).toBe('')
  expect(result.actionPlan.steps).toEqual([])
})
