import { createFileRoute, useRouter } from '@tanstack/react-router'
import { ArchiveScreen, ArchiveScreenSkeleton } from '@/features/archive'
import { savedIdeasQueryOptions } from '@/features/cardnews'
import { LoadError } from '@/shared/ui/load-error/LoadError'

export const Route = createFileRoute('/archive')({
  // 사용자마다 저장 목록이 달라서 기기에서만 그린다
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { tab?: 'comments' } =>
    search.tab === 'comments' ? { tab: 'comments' } : {},
  head: () => ({ meta: [{ title: '보관함 | 뜰각' }, { name: 'robots', content: 'noindex' }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(savedIdeasQueryOptions()),
  pendingComponent: ArchiveScreenSkeleton,
  errorComponent: ArchiveErrorPage,
  component: ArchivePage,
})

function ArchivePage() {
  const router = useRouter()
  const { tab = 'ideas' } = Route.useSearch()
  const navigate = Route.useNavigate()

  return (
    <ArchiveScreen
      tab={tab}
      onTabChange={(next) =>
        void navigate({ search: next === 'comments' ? { tab: next } : {}, replace: true })
      }
      getIdeaHref={(idea) => `/ideas/${idea.id}`}
      onBack={() => {
        if (router.history.canGoBack()) router.history.back()
        else void router.navigate({ to: '/home' })
      }}
      onGoHome={() => void router.navigate({ to: '/home' })}
    />
  )
}

function ArchiveErrorPage() {
  const router = useRouter()
  return (
    <main className="flex min-h-dvh items-center justify-center bg-real-white">
      <LoadError message="보관함을 불러오지 못했어요" onRetry={() => void router.invalidate()} />
    </main>
  )
}
