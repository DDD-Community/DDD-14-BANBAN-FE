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
it('실제 모드에서 목록 API를 사용하고 테스트 계정은 기존 목록을 사용한다', async () => {
  const { fetchSavedIdeas } = await import('./api')
  vi.stubEnv('VITE_ACCOUNT_DEMO', 'false')
  vi.stubEnv('MODE', 'production')
  request.mockResolvedValue({ count: 1, items: [item] })
  await expect(fetchSavedIdeas()).resolves.toMatchObject([{ bookmarkId: 'bookmark-1' }])
  request.mockClear()
  vi.stubEnv('VITE_ACCOUNT_DEMO', 'true')
  await expect(fetchSavedIdeas()).resolves.toEqual([])
  expect(request).not.toHaveBeenCalled()
})

it('실제 카드의 식별자로 저장하고 보관함 ID들을 한 요청으로 삭제한다', async () => {
  const { saveIdea, unsaveIdeas } = await import('./api')
  vi.stubEnv('MODE', 'production')
  vi.stubEnv('VITE_ACCOUNT_DEMO', 'false')
  request.mockResolvedValue({ id: item.id })
  const source = { categoryId: 18, date: '2026-12-01', rank: 2 }
  await saveIdea('18-2026-12-01-2')
  expect(request).toHaveBeenCalledWith('/bookmarks', {
    method: 'POST',
    body: JSON.stringify(source),
  })
  request.mockResolvedValueOnce({ items: [item, { ...item, categoryId: 17, id: 'bookmark-2' }] })
  await unsaveIdeas(['18-2026-12-01-2', '17-2026-12-01-2', '18-2026-12-01-2'])
  expect(request).toHaveBeenLastCalledWith('/bookmarks?ids=bookmark-1&ids=bookmark-2', {
    method: 'DELETE',
  })
  request.mockClear()
  await expect(saveIdea('example')).rejects.toThrow('아이디어를 찾을 수 없어요')
  expect(request).not.toHaveBeenCalled()
})

it('다시 저장해서 ID가 바뀐 카드는 목록에서 현재 ID를 찾아 삭제한다', async () => {
  const { unsaveIdea } = await import('./api')
  vi.stubEnv('MODE', 'production')
  vi.stubEnv('VITE_ACCOUNT_DEMO', 'false')
  request.mockResolvedValueOnce({ count: 1, items: [{ ...item, id: 'new-id' }] })
  await unsaveIdea('18-2026-12-01-2')
  expect(request).toHaveBeenLastCalledWith('/bookmarks?ids=new-id', { method: 'DELETE' })
})
