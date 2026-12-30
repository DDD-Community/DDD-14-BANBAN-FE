import { createFileRoute, Navigate, redirect, useRouter } from '@tanstack/react-router'
import { refreshTodayIdeas } from '@/features/cardnews'
import { updateCommentNickname } from '@/features/community'
import { AccountGate } from '@/features/account/AccountGate'
import { AccountSettings, SettingsSkeleton } from '@/features/account/SettingsScreen'
import { WithdrawalScreen } from '@/features/account/WithdrawalScreen'
import { isEditField, type EditField } from '@/features/account/settings-copy'

type SettingsSearch = { edit?: EditField; withdraw?: 'notice' | 'survey' }

declare module '@tanstack/react-router' {
  interface HistoryState {
    withdrawalFromSettings?: boolean
    withdrawalConfirmed?: boolean
    withdrawalComplete?: boolean
  }
}

export const Route = createFileRoute('/settings')({
  ssr: false,
  head: () => ({ meta: [{ title: '설정 · 뜰각' }] }),
  validateSearch: (search: Record<string, unknown>): SettingsSearch => {
    if (search.withdraw === 'notice' || search.withdraw === 'survey')
      return { withdraw: search.withdraw }
    return isEditField(search.edit) ? { edit: search.edit } : {}
  },
  beforeLoad: ({ search, location }) => {
    if (search.withdraw === 'survey' && !location.state.withdrawalConfirmed) {
      redirect({ to: '/settings', search: { withdraw: 'notice' }, replace: true, throw: true })
    }
  },
  component: SettingsPage,
})
function SettingsPage() {
  const { edit, withdraw } = Route.useSearch()
  const navigate = Route.useNavigate()
  const router = useRouter()
  const { queryClient } = Route.useRouteContext()
  const onHome = () => void navigate({ to: '/home' })
  return (
    <AccountGate fallback={<SettingsSkeleton onHome={onHome} />}>
      {(account) => {
        if (!account.preferences) return <Navigate to="/onboarding" replace />
        if (withdraw)
          return (
            <WithdrawalScreen
              step={withdraw}
              onBack={() => {
                const entry = router.state.location.state
                if (entry.withdrawalFromSettings || entry.withdrawalConfirmed) router.history.back()
                else void navigate({ to: '/settings', search: {}, replace: true })
              }}
              onNext={() =>
                void navigate({
                  to: '/settings',
                  search: { withdraw: 'survey' },
                  state: { withdrawalConfirmed: true },
                })
              }
              onComplete={() =>
                navigate({ to: '/login', replace: true, state: { withdrawalComplete: true } })
              }
            />
          )
        return (
          <AccountSettings
            account={account}
            onNicknameChanged={(nickname) => updateCommentNickname(queryClient, nickname)}
            onTopicChanged={() => Promise.resolve(refreshTodayIdeas(queryClient))}
            edit={edit}
            onEdit={(field) =>
              void navigate({
                to: '/settings',
                search: field ? { edit: field } : {},
                replace: !field,
              })
            }
            onWithdraw={() =>
              void navigate({
                to: '/settings',
                search: { withdraw: 'notice' },
                state: { withdrawalFromSettings: true },
              })
            }
            onHome={onHome}
            onExit={() => void navigate({ to: '/login', replace: true })}
          />
        )
      }}
    </AccountGate>
  )
}
