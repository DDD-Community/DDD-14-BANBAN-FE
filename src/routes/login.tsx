import { useEffect } from 'react'
import { createFileRoute, useLocation } from '@tanstack/react-router'
import { notificationKeys } from '@/features/notifications/queries'
import { LoginScreen } from '@/features/account/LoginScreen'
import { ideaKeys } from '@/features/cardnews'
export const Route = createFileRoute('/login')({
  ssr: false,
  head: () => ({ meta: [{ title: '로그인 · 뜰각' }] }),
  component: LoginPage,
})
function LoginPage() {
  const { queryClient } = Route.useRouteContext()
  const navigate = Route.useNavigate()
  const withdrawn = useLocation({
    select: (location) => location.state.withdrawalComplete === true,
  })
  useEffect(() => {
    if (!withdrawn) return
    const timer = setTimeout(() => {
      void navigate({
        to: '/login',
        replace: true,
        state: (previous) => ({ ...previous, withdrawalComplete: undefined }),
      })
    }, 3000)
    return () => clearTimeout(timer)
  }, [navigate, withdrawn])
  return (
    <LoginScreen
      withdrawn={withdrawn}
      onLogin={(onboarded, showNotificationPrompt) => {
        queryClient.removeQueries({ queryKey: notificationKeys.all })
        queryClient.removeQueries({ queryKey: ideaKeys.all })
        queryClient.removeQueries({ queryKey: ['account', 'preferences'] })
        void navigate({
          to: onboarded ? '/home' : '/onboarding',
          replace: true,
          state: showNotificationPrompt ? { firstRunNotification: true } : {},
        })
      }}
    />
  )
}
