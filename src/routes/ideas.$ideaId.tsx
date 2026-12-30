import { useState } from 'react'
import {
  createFileRoute,
  useLocation,
  useRouter,
  type ErrorComponentProps,
} from '@tanstack/react-router'
import { CommentSection, exampleMode, TryCards } from '@/features/community'
import { DetailScreen, DetailScreenSkeleton } from '@/features/detail'
import { IdeaNotFoundError, ideaQueryOptions, savedIdsQueryOptions } from '@/features/idea'
import { LoadError } from '@/shared/ui/load-error/LoadError'

declare module '@tanstack/react-router' {
  interface HistoryState {
    /** 홈이 화면을 라임으로 덮은 채 상세로 넘긴 시각 */
    bloomedAt?: number
  }
}

/** 이보다 늦게 열렸으면 그사이 스켈레톤을 봤거나 새로 고친 것이라 전환을 잇지 않는다(라우터 pendingMs) */
const BLOOM_VALID_MS = 1000

export const Route = createFileRoute('/ideas/$ideaId')({
  // 저장 상태가 사용자마다 달라서 기기에서만 그린다
  ssr: false,
  // ?comment=ID 이면 그 댓글이나 답글로 바로 간다. 답글 알림과 '내가 쓴 댓글'에서 쓴다
  validateSearch: (search: Record<string, unknown>): { comment?: string } =>
    typeof search.comment === 'string' ? { comment: search.comment } : {},
  head: () => ({ meta: [{ title: '뜰각' }, { name: 'robots', content: 'noindex' }] }),
  loader: ({ context: { queryClient }, params }) =>
    Promise.all([
      queryClient.ensureQueryData(ideaQueryOptions(params.ideaId)),
      // 저장 여부를 못 받아도 글은 읽을 수 있게 한다(prefetchQuery는 실패해도 던지지 않는다)
      queryClient.prefetchQuery(savedIdsQueryOptions()),
    ]),
  pendingComponent: DetailScreenSkeleton,
  errorComponent: IdeaErrorPage,
  component: IdeaPage,
})

function IdeaPage() {
  const { ideaId } = Route.useParams()
  const { comment } = Route.useSearch()
  const router = useRouter()
  const bloomedAt = useLocation({ select: ({ state }) => state.bloomedAt ?? 0 })
  const [bloomed] = useState(() => Date.now() - bloomedAt < BLOOM_VALID_MS)

  return (
    <DetailScreen
      ideaId={ideaId}
      bloomed={bloomed}
      onBack={() => {
        // 홈·보관함에서 열었으면 보던 곳으로, 링크로 바로 들어왔으면 홈으로
        if (router.history.canGoBack()) router.history.back()
        else void router.navigate({ to: '/home' })
      }}
    >
      {(notify) => (
        <>
          {/* 유저로·빌더로 하트는 서버에 아직 없다 */}
          {exampleMode() && <TryCards ideaId={ideaId} onNotify={notify} />}
          <CommentSection ideaId={ideaId} focusCommentId={comment} onNotify={notify} />
        </>
      )}
    </DetailScreen>
  )
}

function IdeaErrorPage({ error }: ErrorComponentProps) {
  const router = useRouter()

  return (
    <main className="flex min-h-dvh items-center justify-center bg-white">
      {error instanceof IdeaNotFoundError ? (
        <LoadError
          message="볼 수 없는 아이디어예요"
          retryLabel="홈으로"
          onRetry={() => void router.navigate({ to: '/home' })}
        />
      ) : (
        <LoadError
          message="아이디어를 불러오지 못했어요"
          onRetry={() => void router.invalidate()}
        />
      )}
    </main>
  )
}
