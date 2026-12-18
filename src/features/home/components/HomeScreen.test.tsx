import { Suspense } from 'react'
import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { devAiCardNews, foodCardNews, ideaKeys } from '@/features/cardnews'
import { createTestQueryClient, renderWithProviders } from '@/shared/test/render'
import { HomeScreen } from './HomeScreen'

afterEach(() => vi.unstubAllEnvs())

function setup() {
  vi.stubEnv('MODE', 'mock')
  const queryClient = createTestQueryClient()
  queryClient.setQueryData(ideaKeys.today(), {
    date: '2026-11-24',
    interest: 'dev-ai',
    nextIdeaAt: '2026-11-25T00:00:00+09:00',
    ideas: [
      { ...devAiCardNews, saved: false },
      { ...foodCardNews, saved: true },
    ],
  })
  return renderWithProviders(
    <Suspense>
      <HomeScreen
        getIdeaHref={(idea) => `/ideas/${idea.id}`}
        onOpenArchive={vi.fn()}
        onOpenSettings={vi.fn()}
      />
    </Suspense>,
    { queryClient },
  )
}

describe('HomeScreen', () => {
  it('카드 북마크로 저장하면 토스트로 알린다', async () => {
    const { user } = setup()

    await user.click(screen.getByRole('button', { name: '보관함에 저장' }))

    expect(await screen.findByText('보관함에 저장했어요')).toBeInTheDocument()
  })

  it('저장된 카드의 북마크를 누르면 해제하고 토스트로 알린다', async () => {
    const { user } = setup()

    await user.click(screen.getByRole('button', { name: '보관함에서 빼기' }))

    expect(await screen.findByText('보관함에서 삭제했어요')).toBeInTheDocument()
  })
})
