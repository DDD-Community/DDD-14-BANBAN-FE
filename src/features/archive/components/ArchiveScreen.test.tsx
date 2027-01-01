import { Suspense, useState } from 'react'
import * as client from '@/shared/api/client'
import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { devAiCardNews, foodCardNews, ideaKeys, type IdeaCard } from '@/features/cardnews'
import { exampleIdeas } from '@/shared/mocks/example-ideas'
import { exampleRequest } from '@/shared/mocks/example-request'
import { createTestQueryClient, renderWithProviders } from '@/shared/test/render'
import { ArchiveScreen } from './ArchiveScreen'

afterEach(() => vi.unstubAllEnvs())

const myComment = {
  id: 'c:2',
  categoryId: 4,
  date: '2026-12-27',
  rank: 1,
  parentId: null,
  nickname: '내 닉네임',
  body: '좋은 생각이에요',
  heartCount: 12,
}

function setup(
  saved: IdeaCard[] | undefined,
  readOnly = false,
  mode = 'app',
  firstLoad?: Promise<unknown>,
  parent = { ...myComment, deleted: false },
) {
  vi.stubEnv('MODE', mode)
  const queryClient = createTestQueryClient()
  queryClient.setDefaultOptions({ queries: { staleTime: Infinity } })
  if (saved) queryClient.setQueryData(ideaKeys.saved(), saved)
  vi.spyOn(client, 'apiRequest').mockImplementation((path, init) => {
    if (path === '/users/me/comments') return Promise.resolve([myComment])
    if (path.startsWith('/trend-ideas/card-news/detail?'))
      return Promise.resolve({
        ...myComment,
        card: { aiAnalysis: { rank: 1 } },
        ideas: [{ idea_name: '특별관 비교 서비스' }],
      })
    if (path.startsWith('/trend-ideas/card-news/comments?'))
      return Promise.resolve([parent, { id: 'reply', parentId: myComment.id }])
    if (path.startsWith('/comments/') && init?.method === 'DELETE') return Promise.resolve()
    return Promise.resolve(
      path.startsWith('/bookmarks?') && init?.method === 'DELETE' ? undefined : { items: [] },
    )
  })
  if (firstLoad) vi.mocked(client.apiRequest).mockReturnValueOnce(firstLoad)
  const onGoHome = vi.fn()
  const onBack = vi.fn()
  function TestArchive() {
    const [tab, setTab] = useState<'ideas' | 'comments'>('ideas')
    return (
      <Suspense>
        <ArchiveScreen
          tab={tab}
          onTabChange={setTab}
          readOnly={readOnly}
          getIdeaHref={(idea) => `/ideas/${idea.id}`}
          onBack={onBack}
          onGoHome={onGoHome}
        />
      </Suspense>
    )
  }
  const utils = renderWithProviders(<TestArchive />, { queryClient })
  return { ...utils, onGoHome, onBack }
}

const saved: IdeaCard[] = [
  { ...devAiCardNews, saved: true, bookmarkId: 'mcp-bookmark' },
  { ...foodCardNews, saved: true },
]

describe('ArchiveScreen', () => {
  it('첫 조회 중에도 보관함 헤더와 탭을 유지하고 응답 전에는 빈 상태를 표시하지 않는다', async () => {
    let finish!: (value: { items: [] }) => void
    const loading = new Promise((resolve) => {
      finish = resolve
    })
    const { user, onBack } = setup(undefined, false, 'app', loading)
    const header = screen.getByRole('heading', { name: '보관함' })
    expect(screen.getByRole('button', { name: '저장한 아이디어' })).toBeVisible()
    expect(screen.getByRole('button', { name: /^내가 쓴 댓글/ })).toBeVisible()
    expect(screen.queryByText('아직 저장한 아이디어가 없어요')).toBeNull()
    await user.click(screen.getByRole('button', { name: '뒤로 가기' }))
    expect(onBack).toHaveBeenCalledOnce()
    finish({ items: [] })
    expect(await screen.findByText('아직 저장한 아이디어가 없어요')).toBeVisible()
    expect(screen.getByRole('heading', { name: '보관함' })).toBe(header)
  })

  it('저장 목록 요청이 실패해도 탭을 유지하고 목록만 다시 불러온다', async () => {
    let reject!: (reason: Error) => void
    const loading = new Promise((_, fail) => {
      reject = fail
    })
    const { user } = setup(undefined, false, 'app', loading)
    reject(new client.ApiError(400))
    expect(await screen.findByText('보관함을 불러오지 못했어요')).toBeVisible()
    expect(screen.getByRole('button', { name: /^내가 쓴 댓글/ })).toBeVisible()
    await user.click(screen.getByRole('button', { name: '다시 시도' }))
    expect(await screen.findByText('아직 저장한 아이디어가 없어요')).toBeVisible()
  })

  it('조회 전용 목록은 카드를 표시하고 편집 버튼을 숨긴다', () => {
    setup(saved, true)
    expect(screen.getByRole('list', { name: '저장한 아이디어' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '편집' })).not.toBeInTheDocument()
  })
  it('저장한 아이디어를 개수와 함께 보여 준다', () => {
    setup(saved)

    expect(screen.getByRole('button', { name: '저장한 아이디어 2' })).toBeInTheDocument()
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
    expect(
      screen.getByRole('dialog', { name: '아이디어 1개를 삭제할까요?' }),
    ).toHaveAccessibleDescription('삭제하면 복구할 수 없어요')

    await user.click(screen.getByRole('button', { name: '확인' }))

    expect(await screen.findByText('아이디어 1개를 삭제했어요')).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /MCP 서버 비교 보드/ })).not.toBeInTheDocument()
  })

  it('두 개를 선택한 뒤 취소하면 선택을 유지하고 삭제를 확정한 뒤에만 개수를 알린다', async () => {
    const { user } = setup(saved.map((idea, index) => ({ ...idea, bookmarkId: String(index + 1) })))
    await user.click(screen.getByRole('button', { name: '편집' }))
    for (const checkbox of screen.getAllByRole('checkbox')) await user.click(checkbox)
    await user.click(screen.getByRole('button', { name: '2개 삭제' }))
    const dialog = screen.getByRole('dialog', { name: '아이디어 2개를 삭제할까요?' })
    await user.click(within(dialog).getByRole('button', { name: '취소' }))
    expect(screen.getAllByRole('checkbox', { checked: true })).toHaveLength(2)
    expect(screen.queryByText('아이디어 2개를 삭제했어요')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '2개 삭제' }))
    await user.click(screen.getByRole('button', { name: '확인' }))
    expect(await screen.findByText('아이디어 2개를 삭제했어요')).toBeVisible()
    expect(screen.getByRole('button', { name: '편집' })).toBeDisabled()
  })

  it('삭제가 실패하면 선택이 복구되고 완료 토스트가 뜨지 않는다', async () => {
    const { user } = setup(saved)
    await user.click(screen.getByRole('button', { name: '편집' }))
    vi.mocked(client.apiRequest).mockRejectedValueOnce(new Error('offline'))
    await user.click(screen.getByRole('checkbox', { name: 'MCP 서버 비교 보드 선택' }))
    await user.click(screen.getByRole('button', { name: '1개 삭제' }))
    await user.click(screen.getByRole('button', { name: '확인' }))
    expect(await screen.findByText('아이디어를 삭제하지 못했어요')).toBeVisible()
    expect(screen.queryByText('아이디어 1개를 삭제했어요')).not.toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'MCP 서버 비교 보드 선택' })).toBeChecked()
  })

  it('편집 중에 뒤로 가기를 누르면 화면을 나가지 않고 편집만 끝낸다', async () => {
    const { user, onBack } = setup(saved)

    await user.click(screen.getByRole('button', { name: '편집' }))
    await user.click(screen.getByRole('button', { name: '뒤로 가기' }))

    expect(onBack).not.toHaveBeenCalled()
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  })

  it('댓글을 불러오지 못하면 빈 목록 대신 오류를 표시하고 다시 시도한다', async () => {
    let reject!: (reason: Error) => void
    const loading = new Promise((_, fail) => {
      reject = fail
    })
    const { user } = setup([], false, 'mock', loading)
    await user.click(screen.getByRole('button', { name: /^내가 쓴 댓글/ }))
    expect(screen.getByText('댓글을 불러오는 중이에요')).toBeVisible()
    reject(new Error('offline'))
    expect(await screen.findByText('댓글을 불러오지 못했어요')).toBeVisible()
    expect(screen.queryByText('아직 작성한 댓글이 없어요')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '다시 시도' }))
    expect(await screen.findByText('좋은 생각이에요')).toBeVisible()
  })

  it('운영 모드에서 내 댓글을 개별 삭제하고 저장한 아이디어는 유지한다', async () => {
    const { user } = setup(saved)
    await user.click(await screen.findByRole('button', { name: '내가 쓴 댓글 1' }))
    expect(await screen.findByText('답글 1')).toBeVisible()
    expect(screen.getByRole('link', { name: /특별관 비교 서비스/ })).toHaveAttribute(
      'href',
      '/ideas/4-2026-12-27-1?comment=c%3A2',
    )
    await user.click(screen.getByRole('button', { name: '편집' }))
    await user.click(screen.getByRole('checkbox', { name: '좋은 생각이에요 선택' }))
    await user.click(screen.getByRole('button', { name: '1개 삭제' }))
    await user.click(screen.getByRole('button', { name: '확인' }))
    expect(await screen.findByText('댓글 1개를 삭제했어요')).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('아직 작성한 댓글이 없어요')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '저장한 아이디어 2' })).toBeInTheDocument()
    expect(screen.getByText('아이디어에 댓글을 남기면 여기에 모여요')).toBeVisible()
    expect(screen.getByRole('button', { name: '편집' })).toBeDisabled()
    expect(screen.queryByRole('button', { name: '아이디어 둘러보기' })).not.toBeInTheDocument()
    expect(client.apiRequest).toHaveBeenCalledWith(
      '/comments/c%3A2',
      expect.objectContaining({ method: 'DELETE' }),
    )
  })

  it('마지막 항목을 즉시 숨기고 실패하면 선택을 복구해 다시 시도할 수 있다', async () => {
    const { user } = setup(saved.slice(0, 1))
    await screen.findByRole('button', { name: '내가 쓴 댓글 1' })
    let fail!: (reason: Error) => void
    vi.mocked(client.apiRequest).mockReturnValueOnce(
      new Promise((_, reject) => {
        fail = reject
      }),
    )
    await user.click(screen.getByRole('button', { name: '편집' }))
    const checkbox = screen.getByRole('checkbox')
    await user.click(checkbox)
    await user.click(screen.getByRole('button', { name: '1개 삭제' }))
    await user.click(screen.getByRole('button', { name: '확인' }))
    expect(await screen.findByText('아직 저장한 아이디어가 없어요')).toBeVisible()
    expect(screen.getByRole('button', { name: '저장한 아이디어 0' })).toBeVisible()
    expect(screen.queryByRole('checkbox')).toBeNull()
    expect(screen.queryByText('아이디어 1개를 삭제했어요')).toBeNull()
    fail(new Error('offline'))
    expect(await screen.findByText('아이디어를 삭제하지 못했어요')).toBeVisible()
    expect(screen.getByRole('button', { name: '저장한 아이디어 1' })).toBeVisible()
    expect(screen.getByRole('checkbox')).toBeChecked()
    expect(screen.getByRole('button', { name: '1개 삭제' })).toBeEnabled()
  })

  it('댓글 삭제 중 탭을 이동해도 개수를 바로 반영하고 실패 시 댓글만 복구한다', async () => {
    const { user } = setup(saved, false, 'mock')
    await user.click(await screen.findByRole('button', { name: '내가 쓴 댓글 1' }))
    let fail!: (reason: Error) => void
    vi.mocked(client.apiRequest).mockReturnValueOnce(
      new Promise((_, reject) => {
        fail = reject
      }),
    )
    await user.click(screen.getByRole('button', { name: '편집' }))
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: '1개 삭제' }))
    await user.click(screen.getByRole('button', { name: '확인' }))
    expect(await screen.findByText('아직 작성한 댓글이 없어요')).toBeVisible()
    expect(screen.getByRole('button', { name: '내가 쓴 댓글 0' })).toBeVisible()
    await user.click(screen.getByRole('button', { name: '저장한 아이디어 2' }))
    expect(screen.getByRole('list', { name: '저장한 아이디어' })).toBeVisible()
    expect(screen.getByRole('button', { name: '편집' })).toBeDisabled()
    fail(new Error('offline'))
    expect(await screen.findByText('댓글을 삭제하지 못했어요')).toBeVisible()
    expect(screen.queryByRole('checkbox')).toBeNull()
    await user.click(screen.getByRole('button', { name: '내가 쓴 댓글 1' }))
    expect(screen.getByText('좋은 생각이에요')).toBeVisible()
  })

  it('테스트 계정도 상세에서 작성한 댓글을 보관함에서 지우면 상세에서 사라진다', async () => {
    sessionStorage.clear()
    vi.stubEnv('VITE_ACCOUNT_DEMO', 'true')
    const { categoryId, date, rank } = exampleIdeas()[0]!
    const path = `/trend-ideas/card-news/comments?categoryId=${categoryId}&date=${date}&rank=${rank}`
    const content = '테스트 계정으로 작성한 댓글'
    await exampleRequest(path, { method: 'POST', body: JSON.stringify({ body: content }) })
    const { user } = setup([], false, 'test')
    await user.click(await screen.findByRole('button', { name: '내가 쓴 댓글 1' }))
    expect(screen.getByText(content)).toBeVisible()
    await user.click(screen.getByRole('button', { name: '편집' }))
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: '1개 삭제' }))
    await user.click(screen.getByRole('button', { name: '확인' }))
    expect(await screen.findByText('아직 작성한 댓글이 없어요')).toBeVisible()
    const comments = await exampleRequest<{ body: string }[]>(path)
    expect(comments.map((comment) => comment.body)).not.toContain(content)
    expect(client.apiRequest).not.toHaveBeenCalled()
    sessionStorage.clear()
  })

  it('답글 카드에는 원댓글과 내 답글, 좋아요만 표시한다', async () => {
    const reply = { ...myComment, id: 'reply', parentId: myComment.id, body: '내 답글' }
    const { user } = setup(saved, false, 'app', Promise.resolve([reply]))
    await user.click(await screen.findByRole('button', { name: '내가 쓴 댓글 1' }))
    const card = within(await screen.findByRole('link', { name: /내 답글/ }))
    expect(await card.findByText(myComment.body)).toBeVisible()
    expect(card.getByText('내 답글')).toBeVisible()
    expect(card.getByText('12')).toBeVisible()
    expect(card.queryByText(/^답글 /)).toBeNull()
  })

  it('원댓글이 삭제된 경우 본문을 숨기고 내 답글은 유지한다', async () => {
    const reply = { ...myComment, id: 'reply', parentId: myComment.id, body: '내 답글' }
    const { user } = setup(saved, false, 'app', Promise.resolve([reply]), {
      ...myComment,
      deleted: true,
    })
    await user.click(await screen.findByRole('button', { name: '내가 쓴 댓글 1' }))
    expect(await screen.findByText('삭제된 댓글이에요')).toBeVisible()
    expect(screen.queryByText(myComment.body)).toBeNull()
    expect(screen.getByText('내 답글')).toBeVisible()
  })

  it('일부만 지워지면 실패한 답글만 선택 상태로 남겨 다시 삭제한다', async () => {
    const reply = { ...myComment, id: 'reply', parentId: myComment.id, body: '내 답글' }
    const { user } = setup(saved, false, 'app', Promise.resolve([reply, myComment]))
    await user.click(await screen.findByRole('button', { name: '내가 쓴 댓글 2' }))
    expect(await screen.findByText('답글 1')).toBeVisible()
    expect(screen.getAllByRole('link')[0]).toHaveAttribute(
      'href',
      '/ideas/4-2026-12-27-1?comment=reply',
    )
    expect(
      vi.mocked(client.apiRequest).mock.calls.filter(([path]) => path.includes('/detail?')),
    ).toHaveLength(1)
    expect(client.apiRequest).not.toHaveBeenCalledWith('/users/me/nickname', expect.anything())
    await user.click(screen.getByRole('button', { name: '편집' }))
    for (const checkbox of screen.getAllByRole('checkbox')) await user.click(checkbox)
    await user.click(screen.getByRole('button', { name: '2개 삭제' }))
    vi.mocked(client.apiRequest).mockRejectedValueOnce(new Error('offline'))
    await user.click(screen.getByRole('button', { name: '확인' }))
    expect(await screen.findByText('댓글 1개를 삭제하지 못했어요')).toBeVisible()
    expect(screen.getByRole('checkbox', { name: '내 답글 선택' })).toBeChecked()
    expect(screen.queryByRole('checkbox', { name: '좋은 생각이에요 선택' })).toBeNull()
    await user.click(screen.getByRole('button', { name: '1개 삭제' }))
    await user.click(screen.getByRole('button', { name: '확인' }))
    expect(await screen.findByText('댓글 1개를 삭제했어요')).toBeVisible()
    expect(screen.getByRole('button', { name: '내가 쓴 댓글 0' })).toBeVisible()
    expect(
      vi
        .mocked(client.apiRequest)
        .mock.calls.filter(([, init]) => init?.method === 'DELETE')
        .map(([path]) => path),
    ).toEqual(['/comments/reply', '/comments/c%3A2', '/comments/reply'])
  })

  it('저장한 아이디어가 없으면 편집을 비활성화하고 홈으로 안내한다', async () => {
    const { user, onGoHome } = setup([])

    expect(screen.getByText('아직 저장한 아이디어가 없어요')).toBeInTheDocument()
    expect(screen.getByText('마음에 드는 아이디어를 저장해 보세요')).toBeVisible()
    expect(screen.getByRole('button', { name: '편집' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: '아이디어 둘러보기' }))
    expect(onGoHome).toHaveBeenCalledOnce()
  })
})
