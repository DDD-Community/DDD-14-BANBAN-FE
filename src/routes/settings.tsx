import { createFileRoute, Navigate } from '@tanstack/react-router'
import { AccountGate } from '@/features/account/AccountGate'
import { SettingsScreen } from '@/features/account/SettingsScreen'
import { isEditField, type EditField } from '@/features/account/settings-copy'
export const Route = createFileRoute('/settings')({
  ssr: false,
  head: () => ({ meta: [{ title: '설정 · 뜰각' }] }),
  validateSearch: (search: Record<string, unknown>): { edit?: EditField } =>
    isEditField(search.edit) ? { edit: search.edit } : {},
  component: SettingsPage,
})
function SettingsPage() {
  const { edit } = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <AccountGate>
      {({ preferences }) =>
        preferences ? (
          <SettingsScreen
            preferences={preferences}
            edit={edit}
            onEdit={(field) =>
              void navigate({
                to: '/settings',
                search: field ? { edit: field } : {},
                replace: !field,
              })
            }
            onHome={() => void navigate({ to: '/' })}
            onExit={() => void navigate({ to: '/login', replace: true })}
          />
        ) : (
          <Navigate to="/onboarding" replace />
        )
      }
    </AccountGate>
  )
}
