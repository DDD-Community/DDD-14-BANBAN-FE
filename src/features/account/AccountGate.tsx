import { useQuery } from '@tanstack/react-query'
import { Navigate, Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import type { Account } from './model'
import { sessionOptions } from './queries'
import { AccountLayout } from './AccountLayout'
import { Button } from '@/shared/ui/button/Button'

export function AccountGate({
  children,
  fallback,
}: {
  children: (account: Account) => ReactNode
  fallback?: ReactNode
}) {
  const session = useQuery(sessionOptions)
  if (session.isPending)
    return (
      fallback ?? (
        <AccountLayout>
          <p role="status" className="m-auto text-body-2 text-fg-tertiary">
            계정 정보를 불러오는 중이에요.
          </p>
        </AccountLayout>
      )
    )
  if (session.isError)
    return (
      <AccountLayout>
        <div className="m-auto grid gap-4 p-5">
          <p role="alert">{session.error.message}</p>
          <Button variant="black" onClick={() => void session.refetch()}>
            다시 시도
          </Button>
          <Link to="/login" className="text-center underline">
            로그인으로
          </Link>
        </div>
      </AccountLayout>
    )
  if (!session.data) return <Navigate to="/login" replace />
  return children(session.data)
}
