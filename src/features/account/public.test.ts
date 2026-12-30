import { beforeEach, expect, it, vi } from 'vitest'
import type { RecentIdeasResponse } from '@/shared/api/ideas-contract'
import { contentRequest } from './public'

beforeEach(() => {
  sessionStorage.clear()
  vi.stubEnv('VITE_ACCOUNT_DEMO', 'true')
  return () => vi.unstubAllEnvs()
})

it('테스트 계정 빌드는 서버 대신 예시 데이터로 답하고, 바뀐 값을 기억한다', async () => {
  const fetchSpy = vi.spyOn(globalThis, 'fetch')
  const { ideas } = await contentRequest<RecentIdeasResponse>('/trend-ideas/card-news/recent')
  const [first] = ideas
  expect(first).toBeDefined()

  await contentRequest('/bookmarks', { method: 'POST', body: JSON.stringify(first) })

  await expect(contentRequest('/bookmarks')).resolves.toMatchObject({ count: 1 })
  expect(fetchSpy).not.toHaveBeenCalled()
})

it('예시 데이터의 실패도 서버 오류와 같은 모양으로 알린다', async () => {
  const body = JSON.stringify({ categoryId: 1, date: '2000-01-01', rank: 1 })
  await expect(contentRequest('/bookmarks', { method: 'POST', body })).rejects.toMatchObject({
    name: 'ApiError',
    status: 404,
    code: 'IDEA_NOT_FOUND',
  })
})
