import { createFileRoute, Navigate } from '@tanstack/react-router'
import { AccountGate } from '@/features/account/AccountGate'
import { OnboardingScreen } from '@/features/account/OnboardingScreen'
export const Route = createFileRoute('/onboarding')({
  ssr: false,
  head: () => ({ meta: [{ title: '온보딩 · 뜰각' }] }),
  component: OnboardingPage,
})
function OnboardingPage() {
  const navigate = Route.useNavigate()
  return (
    <AccountGate>
      {(account) =>
        account.preferences ? (
          <Navigate to="/home" replace />
        ) : (
          <OnboardingScreen onDone={() => void navigate({ to: '/home', replace: true })} />
        )
      }
    </AccountGate>
  )
}
