import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'
import { createTestQueryClient } from '@/shared/test/render'
import * as api from './api'
import { devAiCardNews } from './fixtures/cardNews'
import { useDeleteSavedIdeas, useToggleSaveIdea } from './mutations'
import { ideaKeys } from './queries'

const today: api.TodayIdeas = {
  date: '2026-11-24',
  interest: 'DEV_AI',
  nextIdeaAt: '2026-11-25T00:00:00+09:00',
  ideas: [{ ...devAiCardNews, saved: false }],
}

function setup() {
  const queryClient = createTestQueryClient()
  queryClient.setQueryData(ideaKeys.today(), today)
  queryClient.setQueryData(ideaKeys.detail(devAiCardNews.id), { ...devAiCardNews, saved: false })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  const { result } = renderHook(() => useToggleSaveIdea(), { wrapper })
  const savedOf = () => queryClient.getQueryData<api.TodayIdeas>(ideaKeys.today())?.ideas[0]?.saved
  const detailSavedOf = () =>
    queryClient.getQueryData<api.IdeaCard>(ideaKeys.detail(devAiCardNews.id))?.saved
  return { result, savedOf, detailSavedOf }
}

describe('useToggleSaveIdea', () => {
  it('요청이 끝나기 전에 홈 카드와 카드뉴스의 저장 상태를 먼저 바꾼다', async () => {
    let finish = () => {}
    vi.spyOn(api, 'saveIdea').mockImplementation(
      () => new Promise<string | undefined>((resolve) => (finish = () => resolve(undefined))),
    )
    vi.spyOn(api, 'fetchTodayIdeas').mockResolvedValue(today)
    const { result, savedOf, detailSavedOf } = setup()

    act(() => result.current.mutate({ id: devAiCardNews.id, saved: true }))

    await waitFor(() => expect(savedOf()).toBe(true))
    expect(detailSavedOf()).toBe(true)
    act(() => finish())
  })

  it('저장 요청이 실패하면 원래 상태로 되돌린다', async () => {
    vi.spyOn(api, 'saveIdea').mockRejectedValue(new Error('network'))
    vi.spyOn(api, 'fetchTodayIdeas').mockResolvedValue(today)
    const { result, savedOf } = setup()

    act(() => result.current.mutate({ id: devAiCardNews.id, saved: true }))

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(savedOf()).toBe(false)
  })
})

describe('useDeleteSavedIdeas', () => {
  it('선택한 아이디어를 보관함 목록에서 바로 빼고, 실패하면 되돌린다', async () => {
    let fail: (error: Error) => void = () => {}
    vi.spyOn(api, 'unsaveIdeas').mockImplementation(
      () => new Promise<void>((_resolve, reject) => (fail = reject)),
    )
    vi.spyOn(api, 'fetchSavedIdeas').mockImplementation(() => new Promise(() => {}))
    const queryClient = createTestQueryClient()
    const saved = [
      { ...devAiCardNews, saved: true },
      { ...devAiCardNews, id: 'other', saved: true },
    ]
    queryClient.setQueryData(ideaKeys.saved(), saved)
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
    const { result } = renderHook(() => useDeleteSavedIdeas(), { wrapper })
    const ids = () => queryClient.getQueryData<api.IdeaCard[]>(ideaKeys.saved())?.map((i) => i.id)

    act(() => result.current.mutate([devAiCardNews.id]))
    await waitFor(() => expect(ids()).toEqual(['other']))

    act(() => fail(new Error('network')))
    await waitFor(() => expect(ids()).toEqual([devAiCardNews.id, 'other']))
  })
})
