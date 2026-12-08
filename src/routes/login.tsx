import { createFileRoute } from '@tanstack/react-router'
import { LoginScreen } from '@/features/account/LoginScreen'
export const Route = createFileRoute('/login')({
  ssr: false,
  head: () => ({ meta: [{ title: '로그인 · 뜰각' }] }),
  component: LoginPage,
})
function LoginPage() {
  const navigate = Route.useNavigate()
  return (
    <LoginScreen
      onLogin={(onboarded) => void navigate({ to: onboarded ? '/' : '/onboarding', replace: true })}
    />
  )
}
