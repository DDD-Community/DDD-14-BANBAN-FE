import { createFileRoute, Navigate } from '@tanstack/react-router'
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
  return (
    <AccountGate>
      {(account) =>
        account.preferences && !restart ? (
          <Navigate to="/home" replace />
        ) : (
          <OnboardingScreen
            onDone={() => void navigate({ to: '/home', replace: true })}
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
