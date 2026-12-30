import { createFileRoute, useRouter } from '@tanstack/react-router'
import { unreadOptions } from '@/features/notifications/queries'
import { useQuery, useQueryErrorResetBoundary } from '@tanstack/react-query'
import { HomeScreen, HomeScreenSkeleton } from '@/features/home'
import { recentIdeasQueryOptions } from '@/features/idea'
import { LoadError } from '@/shared/ui/load-error/LoadError'

interface HomeSearch {
  /** 보던 아이디어. 상세에서 뒤로 왔을 때 그 자리로 돌아온다 */
  idea?: string
  /** 새 아이디어 알림을 받은 날. 그날의 첫 아이디어부터 보여 준다 */
  date?: string
}

export const Route = createFileRoute('/home')({
  // 로그인한 사용자만 보는 화면이라 프리렌더·서버 렌더 없이 기기에서만 그린다
  ssr: false,
  validateSearch: (search: Record<string, unknown>): HomeSearch => ({
    ...(typeof search.idea === 'string' && { idea: search.idea }),
    ...(typeof search.date === 'string' && { date: search.date }),
  }),
  head: () => ({
    meta: [{ title: '뜰각' }, { name: 'robots', content: 'noindex' }],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(recentIdeasQueryOptions()),
  pendingComponent: HomeScreenSkeleton,
  errorComponent: HomeErrorPage,
  component: HomePage,
})

function HomePage() {
  const navigate = Route.useNavigate()
  const unread = useQuery(unreadOptions)
  const { idea, date } = Route.useSearch()

  return (
    <HomeScreen
      // 홈을 보는 중에 다른 날 알림을 누르면 그날 아이디어로 다시 연다
      key={date}
      ideaId={idea}
      date={date}
      getIdeaHref={({ id }) => `/ideas/${id}`}
      onOpenIdea={({ id }) =>
        void navigate({
          to: '/ideas/$ideaId',
          params: { ideaId: id },
          state: { bloomedAt: Date.now() },
        })
      }
      // 고를 때마다 기록이 쌓이지 않게 지금 주소만 바꾼다
      onIdeaChange={(ideaId) =>
        void navigate({
          search: (previous) => (ideaId ? { ...previous, idea: ideaId } : {}),
          replace: true,
          resetScroll: false,
        })
      }
      onOpenSettings={() => void navigate({ to: '/settings' })}
      hasUnread={(unread.data ?? 0) > 0}
      onOpenNotifications={() => void navigate({ to: '/notifications' })}
      onOpenArchive={() => void navigate({ to: '/archive' })}
    />
  )
}

function HomeErrorPage() {
  const router = useRouter()
  const { reset } = useQueryErrorResetBoundary()

  return (
    <main className="flex min-h-dvh items-center justify-center bg-white">
      <LoadError
        message="오늘의 아이디어를 불러오지 못했어요"
        onRetry={() => {
          reset()
          void router.invalidate()
        }}
      />
    </main>
  )
}
