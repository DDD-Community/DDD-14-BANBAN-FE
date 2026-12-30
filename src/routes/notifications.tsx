import { createFileRoute, useRouter, Navigate } from '@tanstack/react-router'
import { AccountGate } from '@/features/account/AccountGate'
import {
  NotificationsScreen,
  NotificationsSkeleton,
} from '@/features/notifications/NotificationsScreen'

export const Route = createFileRoute('/notifications')({
  ssr: false,
  head: () => ({ meta: [{ title: '알림함 | 뜰각' }, { name: 'robots', content: 'noindex' }] }),
  component: NotificationsPage,
})

function NotificationsPage() {
  const router = useRouter()
  const onBack = () => {
    if (router.history.canGoBack()) router.history.back()
    else void router.navigate({ to: '/home', replace: true })
  }
  const screen = (
    <NotificationsScreen
      onOpenSettings={() => void router.navigate({ to: '/settings' })}
      onBack={onBack}
    />
  )
  return import.meta.env.MODE === 'app' ? (
    <AccountGate fallback={<NotificationsSkeleton onBack={onBack} />}>
      {(account) => (account.preferences ? screen : <Navigate to="/onboarding" replace />)}
    </AccountGate>
  ) : (
    screen
  )
}
