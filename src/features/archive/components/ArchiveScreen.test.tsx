import { Suspense } from 'react'
import * as client from '@/shared/api/client'
import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { devAiCardNews, foodCardNews, ideaKeys, type IdeaCard } from '@/features/cardnews'
import { createTestQueryClient, renderWithProviders } from '@/shared/test/render'
import { ArchiveScreen } from './ArchiveScreen'

afterEach(() => vi.unstubAllEnvs())

function setup(saved: IdeaCard[], readOnly = false) {
  vi.stubEnv('MODE', 'mock')
  const queryClient = createTestQueryClient()
  queryClient.setDefaultOptions({ queries: { staleTime: Infinity } })
  queryClient.setQueryData(ideaKeys.saved(), saved)
  vi.spyOn(client, 'apiRequest').mockImplementation((_path, init) =>
    Promise.resolve(init?.method === 'DELETE' ? undefined : { items: [] }),
  )
  const onGoHome = vi.fn()
  const onBack = vi.fn()
  const utils = renderWithProviders(
    <Suspense>
      <ArchiveScreen
        readOnly={readOnly}
        getIdeaHref={(idea) => `/ideas/${idea.id}`}
        onBack={onBack}
        onGoHome={onGoHome}
      />
    </Suspense>,
    { queryClient },
  )
  return { ...utils, onGoHome, onBack }
}

const saved: IdeaCard[] = [
  { ...devAiCardNews, saved: true, bookmarkId: 'mcp-bookmark' },
  { ...foodCardNews, saved: true },
]

describe('ArchiveScreen', () => {
  it('조회 전용 목록은 카드를 표시하고 편집 버튼을 숨긴다', () => {
    setup(saved, true)
    expect(screen.getByRole('list', { name: '저장한 아이디어' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '편집' })).not.toBeInTheDocument()
  })
  it('저장한 아이디어를 개수와 함께 보여 준다', () => {
    setup(saved)

    expect(screen.getByText('저장한 아이디어 2개')).toBeInTheDocument()
    expect(
      within(screen.getByRole('list', { name: '저장한 아이디어' })).getAllByRole('listitem'),
    ).toHaveLength(2)
  })

  it('편집에서 고른 것만 삭제하고 알림을 띄운다', async () => {
    const { user } = setup(saved)

    await user.click(screen.getByRole('button', { name: '편집' }))
    expect(screen.getByRole('button', { name: '0개 삭제' })).toBeDisabled()

    await user.click(screen.getByRole('checkbox', { name: 'MCP 서버 비교 보드 선택' }))
    await user.click(screen.getByRole('button', { name: '1개 삭제' }))
    expect(screen.getByRole('dialog', { name: '아이디어 1개를 삭제할까요?' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '확인' }))

    expect(await screen.findByRole('dialog', { name: '삭제되었습니다.' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /MCP 서버 비교 보드/ })).not.toBeInTheDocument()
  })

  it('편집 중에 뒤로 가기를 누르면 화면을 나가지 않고 편집만 끝낸다', async () => {
    const { user, onBack } = setup(saved)

    await user.click(screen.getByRole('button', { name: '편집' }))
    await user.click(screen.getByRole('button', { name: '뒤로 가기' }))

    expect(onBack).not.toHaveBeenCalled()
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  })

  it('비어 있으면 안내와 홈으로 가는 버튼만 보여 준다', async () => {
    const { user, onGoHome } = setup([])

    expect(screen.getByText('아직 저장한 아이디어가 없어요')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '편집' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '아이디어 둘러보기' }))
    expect(onGoHome).toHaveBeenCalledOnce()
  })
})
