import { Suspense } from 'react'
import { screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ideaKeys, type Idea } from '@/features/idea'
import { createTestQueryClient, renderWithProviders } from '@/shared/test/render'
import { DetailScreen } from './DetailScreen'

const request = vi.hoisted(() => vi.fn())
const openInAppBrowser = vi.hoisted(() => vi.fn())
const openShareSheet = vi.hoisted(() => vi.fn())
vi.mock('@/features/account/public', () => ({ contentRequest: request }))
vi.mock('@/shared/platform/in-app-browser', () => ({ openInAppBrowser }))
vi.mock('@/shared/platform/share', () => ({ openShareSheet }))

const idea: Idea = {
  id: '4-2026-12-27-1',
  date: '2026-12-27',
  keyword: '듄3',
  name: '특별관 비교 서비스',
  description: '',
  solution: '나에게 맞는 곳을 바로 찾을 수 있어요.',
  hook: '남은 자리 중 어디가 나을까?',
  happening: '특별관 좋은 자리가 금방 매진되고 있어요.',
  pain: '하나씩 비교하기 번거롭죠.',
  features: [
    { name: '상영관 나란히 비교', reason: '상영관을 나란히 비교해요' },
    { name: '내 자리 고르기', reason: '앉을 자리를 직접 골라요' },
  ],
  sources: [
    { title: '듄3 특별관 매진', url: 'https://example.com/1', press: 'OO일보', date: '2026-12-26' },
    { title: '특별관 후기', url: 'https://example.com/2', press: 'OO뉴스', date: '' },
  ],
}

function setup(data: Partial<Idea> = {}) {
  const queryClient = createTestQueryClient()
  queryClient.setDefaultOptions({ queries: { staleTime: Infinity } })
  queryClient.setQueryData(ideaKeys.detail(idea.id), { ...idea, ...data })
  queryClient.setQueryData(ideaKeys.savedIds(), [])
  return renderWithProviders(
    <Suspense>
      <DetailScreen ideaId={idea.id} onBack={vi.fn()}>
        {() => <p>댓글 자리</p>}
      </DetailScreen>
    </Suspense>,
    { queryClient },
  )
}

/** 저장 요청에는 answer()를 부를 때까지 답하지 않는 보관함 */
function fakeBookmarks() {
  let saved = false
  let answer = () => {}
  const answered = new Promise<void>((resolve) => (answer = resolve))
  const item = {
    id: 'bookmark-1',
    categoryId: 4,
    date: '2026-12-27',
    card: { keyword: '듄3', aiAnalysis: { rank: 1 } },
  }
  request.mockImplementation(async (_path: string, init?: RequestInit) => {
    if (!init?.method) return { items: saved ? [item] : [] }
    if (init.method === 'POST') await answered
    saved = init.method === 'POST'
    return { id: item.id }
  })
  return {
    answer: () => answer(),
    methods: () =>
      request.mock.calls.flatMap(([, init]) => (init as RequestInit | undefined)?.method ?? []),
  }
}

// 토스트 안을 누르면 Radix가 부르는데 jsdom에는 없다
Element.prototype.hasPointerCapture = () => false

beforeEach(() => {
  request.mockReset()
  openInAppBrowser.mockReset().mockResolvedValue(undefined)
  openShareSheet.mockReset().mockResolvedValue('shared')
})

describe('DetailScreen', () => {
  it('키워드와 이름, 본문, 추천 기능을 순서대로 보여 준다', () => {
    setup()

    expect(screen.getByRole('heading', { level: 1, name: '특별관 비교 서비스' })).toBeVisible()
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      '듄3, 무슨 일이야?',
      '그래서 뭐가 불편한데?',
      '이걸 만들면 뜰각',
      '뜰각이 추천하는 핵심 기능',
    ])
    expect(screen.getByText('12월 27일')).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      '상영관 나란히 비교',
      '내 자리 고르기',
    ])
    expect(screen.getByText('댓글 자리')).toBeInTheDocument()
  })

  it('참고한 글을 누르면 목록이 열리고, 글을 누르면 원문을 연다', async () => {
    const { user } = setup()

    await user.click(screen.getByRole('button', { name: '참고한 글 2' }))
    const sheet = screen.getByRole('dialog', { name: '참고한 글 2' })
    expect(
      within(sheet).getByRole('button', { name: /특별관 매진.*OO일보.*12월 26일/ }),
    ).toBeVisible()
    // 날짜가 없는 글은 언론사만 보여 준다
    await user.click(within(sheet).getByRole('button', { name: /특별관 후기\s*OO뉴스$/ }))

    expect(openInAppBrowser).toHaveBeenCalledWith('https://example.com/2')
  })

  it('참고한 글이 없으면 숨긴다', () => {
    setup({ sources: [] })

    expect(screen.queryByRole('button', { name: /참고한 글/ })).not.toBeInTheDocument()
  })

  it('저장하면 결과를 기다리지 않고 바로 알리고, 다시 누르면 풀린다', async () => {
    const { user } = setup()
    const server = fakeBookmarks()

    await user.click(screen.getByRole('button', { name: '저장하기' }))
    // 아직 서버가 답하지 않았다
    expect(await screen.findByText('보관함에 저장했어요')).toBeInTheDocument()
    server.answer()
    await user.click(screen.getByRole('button', { name: '저장했어요' }))

    expect(await screen.findByText('보관함에서 삭제했어요')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '저장하기' })).toBeInTheDocument()
  })

  it('저장하자마자 토스트의 취소를 눌러도 저장한 뒤 차례로 푼다', async () => {
    const { user } = setup()
    const server = fakeBookmarks()

    await user.click(screen.getByRole('button', { name: '저장하기' }))
    await user.click(await screen.findByRole('button', { name: '취소' }))

    expect(await screen.findByText('보관함에서 삭제했어요')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '취소' })).not.toBeInTheDocument()
    expect(server.methods()).toEqual(['POST'])
    server.answer()
    await waitFor(() => expect(server.methods()).toEqual(['POST', 'DELETE']))
    expect(screen.getByRole('button', { name: '저장하기' })).toBeInTheDocument()
  })

  it('저장에 실패하면 버튼을 되돌리고 알린다', async () => {
    const { user } = setup()
    request.mockRejectedValue(new Error('network'))

    await user.click(screen.getByRole('button', { name: '저장하기' }))

    expect(await screen.findByText('보관함에 저장하지 못했어요')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '저장하기' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '취소' })).not.toBeInTheDocument()
  })

  it('공유 창에 이름과 한 줄 소개를 넘기고, 복사로 대신했으면 알린다', async () => {
    openShareSheet.mockResolvedValue('copied')
    const { user } = setup()

    await user.click(screen.getByRole('button', { name: '공유하기' }))

    expect(openShareSheet).toHaveBeenCalledWith(
      expect.objectContaining({ text: '특별관 비교 서비스\n남은 자리 중 어디가 나을까?' }),
    )
    expect(await screen.findByText('공유할 내용을 복사했어요')).toBeInTheDocument()
  })
})
