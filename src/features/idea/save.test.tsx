import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/shared/api/client'
import { createTestQueryClient } from '@/shared/test/render'
import { fetchIdea, IdeaNotFoundError, saveIdea, unsaveIdea, type SavedIdea } from './api'
import { useToggleSaveIdea } from './mutations'
import { ideaKeys } from './queries'

const request = vi.hoisted(() => vi.fn())
vi.mock('@/features/account/public', () => ({ contentRequest: request }))

const id = '4-2026-12-27-1'
const bookmark = {
  id: 'bookmark-1',
  categoryId: 4,
  date: '2026-12-27',
  card: { keyword: '듄3', aiAnalysis: { rank: 1 } },
}

beforeEach(() => {
  request.mockReset()
})

describe('아이디어 요청', () => {
  it('ID에 담긴 값으로 상세를 받고, 없는 아이디어는 따로 알린다', async () => {
    request.mockRejectedValueOnce(new ApiError(404, 'IDEA_NOT_FOUND'))
    await expect(fetchIdea(id)).rejects.toBeInstanceOf(IdeaNotFoundError)
    expect(request).toHaveBeenCalledWith(
      '/trend-ideas/card-news/detail?categoryId=4&date=2026-12-27&rank=1',
      { signal: undefined },
    )

    request.mockRejectedValueOnce(new ApiError(503))
    await expect(fetchIdea(id)).rejects.toBeInstanceOf(ApiError)
  })

  it('이미 저장된 아이디어는 저장에 성공한 것으로 본다', async () => {
    request.mockRejectedValueOnce(new ApiError(409, 'ALREADY_BOOKMARKED'))
    await expect(saveIdea(id)).resolves.toBeUndefined()

    request.mockRejectedValueOnce(new ApiError(500))
    await expect(saveIdea(id)).rejects.toBeInstanceOf(ApiError)
  })

  it('저장을 풀 때는 보관함에서 찾은 ID로 지우고, 없으면 지우지 않는다', async () => {
    request.mockResolvedValueOnce({ items: [bookmark] })
    await unsaveIdea(id)
    expect(request).toHaveBeenLastCalledWith('/bookmarks?ids=bookmark-1', { method: 'DELETE' })

    request.mockReset()
    request.mockResolvedValueOnce({ items: [] })
    await unsaveIdea(id)
    expect(request).toHaveBeenCalledOnce()
  })
})

describe('useToggleSaveIdea', () => {
  function setup() {
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(ideaKeys.savedIds(), [{ ideaId: 'other', bookmarkId: 'b' }])
    const { result } = renderHook(() => useToggleSaveIdea(id), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      ),
    })
    const savedIds = () =>
      queryClient.getQueryData<SavedIdea[]>(ideaKeys.savedIds())?.map(({ ideaId }) => ideaId)
    return { result, savedIds, queryClient }
  }

  it('요청이 끝나기 전에 저장된 것으로 바꾸고, 실패하면 되돌린다', async () => {
    let fail: (error: Error) => void = () => {}
    request.mockImplementation(() => new Promise((_resolve, reject) => (fail = reject)))
    const { result, savedIds } = setup()

    act(() => result.current.mutate(true))
    await waitFor(() => expect(savedIds()).toEqual([id, 'other']))

    act(() => fail(new Error('network')))
    await waitFor(() => expect(savedIds()).toEqual(['other']))
  })

  it('저장이 끝나면 보관함이 받아 둔 예전 목록을 지운다', async () => {
    request.mockResolvedValue({ id: 'bookmark-1' })
    const { result, queryClient } = setup()
    queryClient.setQueryData(ideaKeys.saved(), ['예전 목록'])

    act(() => result.current.mutate(true))

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(queryClient.getQueryData(ideaKeys.saved())).toBeUndefined()
  })
})
