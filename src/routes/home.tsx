import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import { todayIdeasQueryOptions } from '@/features/cardnews'
import { HomeScreen, HomeScreenSkeleton } from '@/features/home'
import { LoadError } from '@/shared/ui/load-error/LoadError'

export const Route = createFileRoute('/home')({
  // 로그인한 사용자마다 내용이 달라서 프리렌더·서버 렌더 없이 기기에서만 그린다
  ssr: false,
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

  // TODO(설정): 설정 화면 라우트가 생기면 onOpenSettings에 연결한다
  return (
    <HomeScreen
      getIdeaHref={(idea) => `/ideas/${idea.id}`}
      onOpenArchive={() => void navigate({ to: '/archive' })}
      onOpenSettings={() => {}}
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
