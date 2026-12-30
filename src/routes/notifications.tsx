import { createFileRoute, useRouter } from '@tanstack/react-router'
import { NotificationsScreen } from '@/features/notifications/NotificationsScreen'

export const Route = createFileRoute('/notifications')({
  ssr: false,
  head: () => ({ meta: [{ title: '알림함 | 뜰각' }, { name: 'robots', content: 'noindex' }] }),
  component: NotificationsPage,
})

function NotificationsPage() {
  const router = useRouter()

  return (
    <NotificationsScreen
      onBack={() => {
        if (router.history.canGoBack()) router.history.back()
        else void router.navigate({ to: '/home', replace: true })
      }}
    />
  )
}
