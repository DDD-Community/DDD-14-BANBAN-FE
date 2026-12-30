import { Navigate, createFileRoute, Link } from '@tanstack/react-router'

import logo from '@/features/account/assets/login-logo.svg'
import { AccountGate } from '@/features/account/AccountGate'

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: '반반' }] }),
  component: HomePage,
})
function HomePage() {
  if (import.meta.env.MODE === 'app' || import.meta.env.VITE_ACCOUNT_DEMO === 'true') {
    return (
      <AccountGate
        fallback={
          <div
            className="grid min-h-dvh place-items-center bg-lime"
            role="status"
            aria-label="뜰각 시작 중"
          >
            <img className="brightness-0" src={logo} alt="" />
          </div>
        }
      >
        {(account) => (
          <Navigate
            to={account.preferences ? '/home' : '/onboarding'}
            state={account.showNotificationPrompt ? { firstRunNotification: true } : {}}
            replace
          />
        )}
      </AccountGate>
    )
  }
  return (
    <main className="mx-auto max-w-[480px] px-5 py-6">
      <h1 className="text-head-1">반반</h1>
      <nav aria-label="계정 메뉴" className="mt-4 flex gap-5 text-body-1">
        <Link to="/login">로그인</Link>
        <Link to="/home">홈</Link>
        <Link to="/settings">설정</Link>
      </nav>
    </main>
  )
}
