import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'
import { createTestQueryClient } from '@/shared/test/render'
import * as api from './api'
import { devAiCardNews } from './fixtures/cardNews'
import { useDeleteSavedIdeas } from './mutations'
import { ideaKeys } from './queries'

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
