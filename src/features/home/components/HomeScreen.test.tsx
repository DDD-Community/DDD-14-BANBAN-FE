import { Suspense } from 'react'
import * as client from '@/shared/api/client'
import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { devAiCardNews, foodCardNews, ideaKeys } from '@/features/cardnews'
import { createTestQueryClient, renderWithProviders } from '@/shared/test/render'
import { HomeScreen } from './HomeScreen'

afterEach(() => vi.unstubAllEnvs())

function setup() {
  vi.stubEnv('MODE', 'mock')
  const queryClient = createTestQueryClient()
  const request = vi.spyOn(client, 'apiRequest').mockImplementation((path, init) => {
    if (path === '/bookmarks' && init?.method === 'POST') return Promise.resolve({ id: 'saved' })
    if (path.startsWith('/bookmarks?') && init?.method === 'DELETE')
      return Promise.resolve(undefined)
    if (path === '/trend-ideas/popular-keywords')
      return Promise.resolve({ date: '2026-11-24', categories: [] })
    return Promise.reject(new Error(`예상하지 않은 요청: ${path}`))
  })
  queryClient.setDefaultOptions({ queries: { staleTime: Infinity } })
  queryClient.setQueryData(ideaKeys.today(), {
    date: '2026-11-24',
    interest: 'DEV_AI',
    nextIdeaAt: null,
    ideas: [
      { ...devAiCardNews, id: '1-2026-12-01-1', saved: false },
      { ...foodCardNews, saved: true, bookmarkId: 'previous-bookmark' },
    ],
  })
  return {
    request,
    ...renderWithProviders(
      <Suspense>
        <HomeScreen
          getIdeaHref={(idea) => `/ideas/${idea.id}`}
          onOpenArchive={vi.fn()}
          onOpenSettings={vi.fn()}
        />
      </Suspense>,
      { queryClient },
    ),
  }
}

describe('HomeScreen', () => {
  it('카드 북마크로 저장하면 토스트로 알린다', async () => {
    const { user } = setup()

    await user.click(screen.getByRole('button', { name: '보관함에 저장' }))

    expect(await screen.findByText('보관함에 저장했어요')).toBeInTheDocument()
  })

  it('이미 저장된 카드의 409 응답은 저장 완료로 처리한다', async () => {
    const { user, request } = setup()
    // 홈에 들어오면 키워드 요청이 먼저 나가서, 그게 끝난 뒤에 저장 요청만 실패시킨다
    await screen.findByRole('heading', { name: '실시간 인기 키워드' })
    request.mockRejectedValueOnce(new client.ApiError(409, 'ALREADY_BOOKMARKED'))

    await user.click(screen.getByRole('button', { name: '보관함에 저장' }))

    expect(await screen.findByText('보관함에 저장했어요')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: '보관함에서 빼기' })).toHaveLength(2)
  })

  it('저장에 실패하면 상태를 되돌리고 실패를 알린다', async () => {
    const { user, request } = setup()
    // 홈에 들어오면 키워드 요청이 먼저 나가서, 그게 끝난 뒤에 저장 요청만 실패시킨다
    await screen.findByRole('heading', { name: '실시간 인기 키워드' })
    request.mockRejectedValueOnce(new client.ApiError(404, 'IDEA_NOT_FOUND'))

    await user.click(screen.getByRole('button', { name: '보관함에 저장' }))

    expect(await screen.findByText('보관함에 저장하지 못했어요')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '보관함에 저장' })).toBeInTheDocument()
  })

  it('저장된 카드의 북마크를 누르면 해제하고 토스트로 알린다', async () => {
    const { user } = setup()

    await user.click(screen.getByRole('button', { name: '보관함에서 빼기' }))

    expect(await screen.findByText('보관함에서 삭제했어요')).toBeInTheDocument()
  })
})
