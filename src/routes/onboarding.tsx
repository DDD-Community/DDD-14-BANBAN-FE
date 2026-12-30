import { createFileRoute, Navigate } from '@tanstack/react-router'
import { refreshTodayIdeas, savedIdeasQueryOptions, useDeleteSavedIdeas } from '@/features/cardnews'
import { AccountGate } from '@/features/account/AccountGate'
import { mockAccountMode } from '@/features/account/session-device'
import { OnboardingScreen } from '@/features/account/OnboardingScreen'
export const Route = createFileRoute('/onboarding')({
  ssr: false,
  head: () => ({ meta: [{ title: '온보딩 · 뜰각' }] }),
  validateSearch: (search: Record<string, unknown>): { restart?: true } =>
    search.restart === true ? { restart: true } : {},
  component: OnboardingPage,
})
function OnboardingPage() {
  const navigate = Route.useNavigate()
  const { restart } = Route.useSearch()
  const { queryClient } = Route.useRouteContext()
  const deleteIdeas = useDeleteSavedIdeas()

  async function resetArchive() {
    try {
      const ideas = await queryClient.fetchQuery({ ...savedIdeasQueryOptions(), staleTime: 0 })
      if (ideas.length) await deleteIdeas.mutateAsync(ideas.map(({ id }) => id))
    } catch (cause) {
      throw new Error('보관함을 초기화하지 못했어요. 다시 시도해 주세요.', { cause })
    }
  }
  return (
    <AccountGate>
      {(account) =>
        account.preferences && !restart ? (
          <Navigate to="/home" replace />
        ) : !account.preferences && mockAccountMode() ? (
          <Navigate to="/login" replace />
        ) : (
          <OnboardingScreen
            resetArchive={account.preferences && restart ? resetArchive : undefined}
            onDone={() => {
              // 다시 시작한 온보딩에서 관심 분야가 바뀌었을 수 있다
              refreshTodayIdeas(queryClient)
              void navigate({ to: '/home', replace: true })
            }}
            onBack={
              account.preferences && restart
                ? () => void navigate({ to: '/settings', replace: true })
                : undefined
            }
          />
        )
      }
    </AccountGate>
  )
}
