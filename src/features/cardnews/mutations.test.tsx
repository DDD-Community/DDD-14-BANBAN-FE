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
  it.each(['성공', '실패'])(
    '삭제 요청 중에는 목록을 유지하고 %s 결과를 반영한다',
    async (outcome) => {
      let finish!: () => void
      const remove = vi.spyOn(api, 'unsaveIdeas').mockImplementation(
        () =>
          new Promise<void>((resolve, reject) => {
            finish = () => (outcome === '성공' ? resolve() : reject(new Error('network')))
          }),
      )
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
      await waitFor(() => expect(remove).toHaveBeenCalledWith([devAiCardNews.id], saved))
      expect(ids()).toEqual([devAiCardNews.id, 'other'])

      act(() => finish())
      await waitFor(() =>
        expect(result.current.status).toBe(outcome === '성공' ? 'success' : 'error'),
      )
      expect(ids()).toEqual(outcome === '성공' ? ['other'] : [devAiCardNews.id, 'other'])
    },
  )
})
