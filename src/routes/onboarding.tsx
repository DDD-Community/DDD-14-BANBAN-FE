import { createFileRoute, Navigate } from '@tanstack/react-router'
import { refreshTodayIdeas } from '@/features/cardnews'
import { AccountGate } from '@/features/account/AccountGate'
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
  return (
    <AccountGate>
      {(account) =>
        account.preferences && !restart ? (
          <Navigate to="/home" replace />
        ) : (
          <OnboardingScreen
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
