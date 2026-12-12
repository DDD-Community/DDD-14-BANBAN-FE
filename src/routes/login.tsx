import { useEffect } from 'react'
import { createFileRoute, useLocation } from '@tanstack/react-router'
import { LoginScreen } from '@/features/account/LoginScreen'
export const Route = createFileRoute('/login')({
  ssr: false,
  head: () => ({ meta: [{ title: '로그인 · 뜰각' }] }),
  component: LoginPage,
})
function LoginPage() {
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
      onLogin={(onboarded) =>
        void navigate({ to: onboarded ? '/home' : '/onboarding', replace: true })
      }
    />
  )
}
