import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { fetchTodayIdeas } from './api'

const request = vi.hoisted(() => vi.fn())
vi.mock('@/features/account/public', () => ({ contentRequest: request }))

const card = (rank: number) => ({
  keyword: `키워드${rank}`,
  aiAnalysis: { rank, idea: `아이디어${rank}` },
})

beforeEach(() => {
  vi.stubEnv('VITE_ACCOUNT_DEMO', 'false')
  request.mockReset()
  request.mockImplementation((path: string) => {
    if (path === '/users/me/preferences') return Promise.resolve({ interestCategory: 'DEV_AI' })
    if (path.startsWith('/trend-ideas/card-news?'))
      return Promise.resolve({
        categoryId: 18,
        categoryName: '개발 / AI도구',
        date: '2026-12-01',
        cards: [{ rank: 1 }, { rank: 2 }],
      })
    if (path.startsWith('/trend-ideas/card-news/detail?')) {
      const rank = Number(new URLSearchParams(path.split('?')[1]).get('rank'))
      return Promise.resolve({
        categoryId: 18,
        categoryName: '개발 / AI도구',
        date: '2026-12-01',
        card: card(rank),
        ideas:
          rank === 1 ? [{ hook: '후킹 문구', main_text1: '첫 줄', main_text2: '둘째 줄' }] : [],
      })
    }
    return Promise.reject(new Error(`예상하지 않은 요청: ${path}`))
  })
})
afterEach(() => vi.unstubAllEnvs())

it('오늘 카드는 card-news 목록에서 찾고 카드마다 detail로 카드뉴스 문구를 채운다', async () => {
  const today = await fetchTodayIdeas(() =>
    Promise.resolve([{ id: '18-2026-12-01-2', bookmarkId: 'b-2' } as never]),
  )

  expect(request).toHaveBeenCalledWith('/trend-ideas/card-news?categoryId=18', {
    signal: undefined,
  })
  expect(request).toHaveBeenCalledWith(
    '/trend-ideas/card-news/detail?categoryId=18&date=2026-12-01&rank=1',
    { signal: undefined },
  )
  expect(today.date).toBe('2026-12-01')
  expect(today.ideas).toMatchObject([
    { id: '18-2026-12-01-1', hook: '후킹 문구', title: '첫 줄\n둘째 줄', saved: false },
    { id: '18-2026-12-01-2', hook: '', title: '아이디어2', saved: true, bookmarkId: 'b-2' },
  ])
})

it('오늘 카드뉴스가 아직 없으면 빈 목록을 돌려준다', async () => {
  request.mockImplementation((path: string) =>
    Promise.resolve(
      path === '/users/me/preferences'
        ? { interestCategory: 'DEV_AI' }
        : { categoryId: 18, categoryName: '개발 / AI도구', date: null, cards: [] },
    ),
  )
  await expect(fetchTodayIdeas(() => Promise.resolve([]))).resolves.toMatchObject({
    date: null,
    ideas: [],
  })
})

it('다음 아이디어 시각은 설정한 받는 시간으로 정한다', async () => {
  vi.useFakeTimers({ now: new Date('2026-12-16T03:00:00Z'), toFake: ['Date'] })
  const fallback = request.getMockImplementation()
  request.mockImplementation((path: string, init?: RequestInit) =>
    path === '/users/me/preferences'
      ? Promise.resolve({ interestCategory: 'DEV_AI', notificationTime: '21:00' })
      : (fallback?.(path, init) as Promise<unknown>),
  )

  const today = await fetchTodayIdeas(() => Promise.resolve([]))

  expect(today.nextIdeaAt).toBe('2026-12-16T12:00:00.000Z')
  vi.useRealTimers()
})
