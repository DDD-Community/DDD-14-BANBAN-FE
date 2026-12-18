import { QueryClient } from '@tanstack/react-query'
import { expect, it, vi } from 'vitest'
import * as api from './api'
import { ideaKeys, refreshTodayIdeas } from './queries'

it('관심 분야를 바꾸면 이전 오늘의 아이디어를 지우고 새로 받기 시작한다', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } })
  client.setQueryData(ideaKeys.today(), { date: '2026-12-16', ideas: [] })
  let resolve: (value: api.TodayIdeas) => void = () => {}
  const fetchTodayIdeas = vi
    .spyOn(api, 'fetchTodayIdeas')
    .mockReturnValue(new Promise((done) => (resolve = done)))

  refreshTodayIdeas(client)

  expect(client.getQueryData(ideaKeys.today())).toBeUndefined()
  expect(fetchTodayIdeas).toHaveBeenCalledOnce()

  const next: api.TodayIdeas = { date: '2026-12-16', interest: 'FOOD', nextIdeaAt: null, ideas: [] }
  resolve(next)
  await vi.waitFor(() => expect(client.getQueryData(ideaKeys.today())).toEqual(next))
})
