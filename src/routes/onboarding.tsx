import { useQueryClient } from '@tanstack/react-query'
import { createFileRoute, Navigate } from '@tanstack/react-router'
import { AccountGate } from '@/features/account/AccountGate'
import { OnboardingScreen } from '@/features/account/OnboardingScreen'
import { savedIdeasQueryOptions, useDeleteSavedIdeas } from '@/features/cardnews'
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
  const client = useQueryClient()
  const deleteIdeas = useDeleteSavedIdeas()

  async function resetArchive() {
    try {
      const ideas = await client.fetchQuery({ ...savedIdeasQueryOptions(), staleTime: 0 })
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
        ) : (
          <OnboardingScreen
            resetArchive={account.preferences && restart ? resetArchive : undefined}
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
