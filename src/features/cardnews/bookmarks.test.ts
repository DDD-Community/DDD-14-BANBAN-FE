import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { fetchSavedIdeas as fetchBookmarks } from './api'

const request = vi.hoisted(() => vi.fn())
vi.mock('@/features/account/public', () => ({ contentRequest: request }))

const item = {
  id: 'bookmark-1',
  categoryName: 'Technology',
  categoryId: 18,
  date: '2026-12-01',
  card: {
    keyword: 'AI',
    searchVolume: 1234,
    increasePercentage: 20,
    aiAnalysis: {
      background: '관심이 늘고 있어요',
      rank: 2,
      reactions: '사용자 반응',
      painPoints: '해결할 문제',
      idea: 'AI 일정 도우미',
      targetCustomer: '직장인',
      coreFeatures: ['일정 정리'],
    },
    sources: [
      { title: '출처', excerpt: '실제 반응', url: 'https://example.com/post', type: 'article' },
    ],
  },
}
beforeEach(() => request.mockReset())
afterEach(() => vi.unstubAllEnvs())

it('실제 저장 카드의 내용을 변환하고 서버의 최근 저장 순서를 유지한다', async () => {
  request.mockResolvedValue({
    count: 2,
    items: [item, { ...item, id: 'bookmark-2', categoryName: 'Sports', categoryId: 17 }],
  })
  const ideas = await fetchBookmarks()
  expect(request).toHaveBeenCalledWith('/bookmarks', { signal: undefined })
  expect(ideas.map(({ id }) => id)).toEqual(['18-2026-12-01-2', '17-2026-12-01-2'])
  expect(ideas[0]).toMatchObject({
    title: 'AI 일정 도우미',
    saved: true,
    category: 'dev-ai',
    reactions: { posts: [{ text: '실제 반응', url: 'https://example.com/post' }] },
  })
  expect(ideas[1]?.category).toBe('sports')
})
it('저장한 카드가 없으면 빈 목록을 반환한다', async () => {
  request.mockResolvedValue({ count: 0, items: [] })
  await expect(fetchBookmarks()).resolves.toEqual([])
})
it('요청 실패와 잘못된 응답을 빈 목록으로 바꾸지 않는다', async () => {
  request.mockRejectedValueOnce(new Error('인증 실패'))
  await expect(fetchBookmarks()).rejects.toThrow('인증 실패')
  request.mockResolvedValue({ count: 1 })
  await expect(fetchBookmarks()).rejects.toThrow('보관함 응답')
})
it('보관함 목록에 북마크 ID를 같이 담는다', async () => {
  const { fetchSavedIdeas } = await import('./api')
  vi.stubEnv('VITE_ACCOUNT_DEMO', 'false')
  vi.stubEnv('MODE', 'production')
  request.mockResolvedValue({ count: 1, items: [item] })
  await expect(fetchSavedIdeas()).resolves.toMatchObject([{ bookmarkId: 'bookmark-1' }])
})

it('보관함 ID들을 한 요청으로 삭제한다', async () => {
  const { unsaveIdeas } = await import('./api')
  request.mockResolvedValueOnce({ items: [item, { ...item, categoryId: 17, id: 'bookmark-2' }] })
  await unsaveIdeas(['18-2026-12-01-2', '17-2026-12-01-2', '18-2026-12-01-2'])
  expect(request).toHaveBeenLastCalledWith('/bookmarks?ids=bookmark-1&ids=bookmark-2', {
    method: 'DELETE',
  })
})
