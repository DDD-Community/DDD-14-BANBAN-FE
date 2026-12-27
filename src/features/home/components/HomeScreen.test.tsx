import { Suspense } from 'react'
import { act, screen } from '@testing-library/react'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ideaKeys, type IdeaSummary } from '@/features/idea'
import { createTestQueryClient, renderWithProviders } from '@/shared/test/render'
import { HomeScreen } from './HomeScreen'

const idea = (name: string, date: string): IdeaSummary => ({
  id: `${date}-${name}`,
  date,
  keyword: '키워드',
  name,
  description: `${name}의 키워드 설명`,
  solution: `${name}의 아이디어 설명`,
})

const ideas = [
  idea('특별관 비교', '2026-12-27'),
  idea('시세 비교', '2026-12-27'),
  idea('마켓 지도', '2026-12-26'),
  idea('사양 확인', '2026-12-25'),
]

async function setup({
  data = ideas,
  ...props
}: Partial<Parameters<typeof HomeScreen>[0]> & { data?: IdeaSummary[] } = {}) {
  const queryClient = createTestQueryClient()
  queryClient.setDefaultOptions({ queries: { staleTime: Infinity } })
  queryClient.setQueryData(ideaKeys.recent(), data)
  const onIdeaChange = vi.fn()
  const router = createRouter({
    history: createMemoryHistory(),
    routeTree: createRootRoute({
      component: () => (
        <Suspense>
          <HomeScreen
            getIdeaHref={({ id }) => `/ideas/${id}`}
            onIdeaChange={onIdeaChange}
            onOpenSettings={vi.fn()}
            onOpenNotifications={vi.fn()}
            onOpenArchive={vi.fn()}
            {...props}
          />
        </Suspense>
      ),
    }),
  })
  // 테스트용 라우터라 앱에 등록한 라우터 타입과 다르다
  const utils = renderWithProviders(<RouterProvider router={router as never} />, { queryClient })
  await screen.findByRole('heading', { level: 1 })
  return { ...utils, queryClient, onIdeaChange }
}

beforeEach(() => {
  vi.useFakeTimers({ now: new Date('2026-12-27T12:00:00+09:00'), shouldAdvanceTime: true })
  // jsdom에 없는 함수. 라우터가 화면을 열 때 부른다
  vi.stubGlobal('scrollTo', vi.fn())
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('HomeScreen', () => {
  it('최신 아이디어부터 보여 주고, 버튼은 그 아이디어 상세로 간다', async () => {
    await setup()

    expect(screen.getByRole('heading', { name: '오늘의 뜰각은?' })).toBeInTheDocument()
    expect(screen.getByText('특별관 비교의 키워드 설명')).toBeInTheDocument()
    expect(screen.getByText('특별관 비교의 아이디어 설명')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '아이디어 보기' })).toHaveAttribute(
      'href',
      '/ideas/2026-12-27-%ED%8A%B9%EB%B3%84%EA%B4%80%20%EB%B9%84%EA%B5%90',
    )
  })

  it('고른 아이디어의 날짜에 따라 제목이 바뀌고 설명도 같이 바뀐다', async () => {
    const { user, onIdeaChange } = await setup()

    await user.click(screen.getByRole('option', { name: /마켓 지도/ }))
    expect(screen.getByRole('heading', { name: '1일 전 뜰각은?' })).toBeInTheDocument()
    expect(screen.getByText('마켓 지도의 아이디어 설명')).toBeInTheDocument()
    expect(onIdeaChange).toHaveBeenLastCalledWith('2026-12-26-마켓 지도')

    await user.click(screen.getByRole('option', { name: /사양 확인/ }))
    expect(screen.getByRole('heading', { name: '2일 전 뜰각은?' })).toBeInTheDocument()
  })

  it('상세에서 돌아오면 보던 아이디어를 보여 준다', async () => {
    await setup({ ideaId: '2026-12-27-시세 비교' })

    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('시세 비교')
  })

  it('새 아이디어 알림으로 열면 그날의 첫 아이디어를 보여 준다', async () => {
    await setup({ date: '2026-12-26' })

    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('마켓 지도')
  })

  it('보던 아이디어가 목록에서 내려갔으면 최신 아이디어를 보여 준다', async () => {
    await setup({ ideaId: '2026-12-20-지난 아이디어' })

    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('특별관 비교')
  })

  it('0시가 지나면 새 목록을 받고 최신 아이디어부터 다시 보여 준다', async () => {
    const { queryClient, onIdeaChange } = await setup({ ideaId: '2026-12-26-마켓 지도' })
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue()

    act(() => {
      vi.advanceTimersByTime(12 * 60 * 60 * 1000)
    })

    expect(invalidate).toHaveBeenCalledWith({ queryKey: ideaKeys.recent() })
    expect(onIdeaChange).toHaveBeenLastCalledWith(undefined)
    // 새 목록이 오기 전에는 어제 것이 최신이다
    expect(screen.getByRole('heading', { name: '1일 전 뜰각은?' })).toBeInTheDocument()
  })

  it('안 읽은 알림이 있으면 종에 표시한다', async () => {
    await setup({ hasUnread: true })

    expect(screen.getByRole('button', { name: '알림함, 안 읽은 알림 있음' })).toBeInTheDocument()
  })

  it('아이디어가 없으면 준비 중이라고 알린다', async () => {
    await setup({ data: [] })

    expect(screen.getByText('오늘의 아이디어를 준비하고 있어요')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: '아이디어 보기' })).not.toBeInTheDocument()
  })
})
