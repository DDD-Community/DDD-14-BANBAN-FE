import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import { todayIdeasQueryOptions } from '@/features/cardnews'
import { HomeScreen, HomeScreenSkeleton } from '@/features/home'
import { LoadError } from '@/shared/ui/load-error/LoadError'

export const Route = createFileRoute('/home')({
  // 로그인한 사용자마다 내용이 달라서 프리렌더·서버 렌더 없이 기기에서만 그린다
  ssr: false,
  // ?card=1 이면 2번째 카드부터 보여 준다. 상세에서 뒤로 왔을 때 보던 카드로 돌아오게 한다(검수 12/19)
  validateSearch: (search: Record<string, unknown>): { card?: number } => {
    const card = Number(search.card)
    return Number.isInteger(card) && card > 0 ? { card } : {}
  },
  head: () => ({
    meta: [{ title: '뜰각' }, { name: 'robots', content: 'noindex' }],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(todayIdeasQueryOptions()),
  pendingComponent: HomeScreenSkeleton,
  errorComponent: HomeErrorPage,
  component: HomePage,
})

function HomePage() {
  const navigate = Route.useNavigate()
  const { card } = Route.useSearch()

  return (
    <HomeScreen
      getIdeaHref={(idea) => `/ideas/${idea.id}`}
      onOpenArchive={() => void navigate({ to: '/archive' })}
      onOpenSettings={() => void navigate({ to: '/settings' })}
      cardIndex={card}
      // 넘길 때마다 기록이 쌓이지 않게 지금 주소만 바꾼다
      onCardIndexChange={(index) =>
        void navigate({
          search: index > 0 ? { card: index } : {},
          replace: true,
          resetScroll: false,
        })
      }
    />
  )
}

function HomeErrorPage() {
  const router = useRouter()
  const { reset } = useQueryErrorResetBoundary()

  return (
    <main className="flex min-h-dvh items-center justify-center bg-real-white">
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
