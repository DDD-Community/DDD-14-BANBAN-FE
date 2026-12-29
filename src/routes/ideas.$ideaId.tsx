import { createFileRoute, useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import {
  CardNewsScreen,
  CardNewsScreenSkeleton,
  IdeaNotFoundError,
  ideaQueryOptions,
} from '@/features/cardnews'
import { DetailSpreadScreen } from '@/features/detail'
import { LoadError } from '@/shared/ui/load-error/LoadError'
import type { ViewMode } from '@/shared/ui/view-toggle/ViewToggle'

export const Route = createFileRoute('/ideas/$ideaId')({
  validateSearch: (search: Record<string, unknown>): { view?: ViewMode; comment?: string } => {
    const comment =
      typeof search.comment === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(search.comment)
        ? search.comment
        : undefined
    if (comment) return { view: 'spread', comment }
    return search.view === 'spread' ? { view: 'spread' } : {}
  },
  // 저장 상태가 사용자마다 달라서 기기에서만 그린다
  ssr: false,
  head: () => ({ meta: [{ title: '뜰각' }, { name: 'robots', content: 'noindex' }] }),
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(ideaQueryOptions(params.ideaId)),
  pendingComponent: CardNewsScreenSkeleton,
  errorComponent: IdeaErrorPage,
  component: IdeaPage,
})

function IdeaPage() {
  const { ideaId } = Route.useParams()
  const router = useRouter()

  // 홈에서 열었으면 뒤로, 링크로 바로 들어왔으면 홈으로
  const close = () => {
    if (router.history.canGoBack()) router.history.back()
    else void router.navigate({ to: '/home' })
  }

  const { view = 'flip', comment } = Route.useSearch()
  const openArchive = () => void router.navigate({ to: '/archive' })
  // 보기 방식만 바꾸는 거라 기록을 쌓지 않는다 (뒤로 가기는 홈으로)
  const changeView = (next: ViewMode) =>
    void router.navigate({
      to: '/ideas/$ideaId',
      params: { ideaId },
      search: next === 'spread' ? { view: next } : {},
      replace: true,
    })

  return view === 'spread' ? (
    <DetailSpreadScreen
      ideaId={ideaId}
      focusComment={comment}
      onBack={close}
      onOpenArchive={openArchive}
      onViewModeChange={changeView}
    />
  ) : (
    <CardNewsScreen
      ideaId={ideaId}
      onClose={close}
      onOpenArchive={openArchive}
      onViewModeChange={changeView}
    />
  )
}

function IdeaErrorPage({ error }: ErrorComponentProps) {
  const router = useRouter()

  return (
    <main className="flex min-h-dvh items-center justify-center bg-real-white">
      {error instanceof IdeaNotFoundError ? (
        <LoadError
          message="지난 아이디어라 볼 수 없어요"
          retryLabel="홈으로"
          onRetry={() => void router.navigate({ to: '/home' })}
        />
      ) : (
        <LoadError
          message="카드뉴스를 불러오지 못했어요"
          onRetry={() => void router.invalidate()}
        />
      )}
    </main>
  )
}
