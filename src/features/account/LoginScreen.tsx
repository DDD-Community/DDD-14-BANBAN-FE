import { useState } from 'react'
import loginLogo from './assets/login-logo.svg'
import kakaoIcon from './assets/login-kakao.svg'
import appleIcon from './assets/login-apple.svg'
import { Button } from '@/shared/ui/button/Button'
import { AccountLayout } from './AccountLayout'
import { InfoDialog, type InfoPage } from './InfoDialog'
import { completeOnboarding, signIn } from './api'
import { mockAccountMode } from './session-device'
import type { Provider } from './model'
import { useAccountMutation } from './queries'

export function LoginScreen({
  onLogin,
  withdrawn = false,
}: {
  onLogin: (onboarded: boolean, showNotificationPrompt: boolean) => void
  withdrawn?: boolean
}) {
  const login = useAccountMutation(async (provider: Provider) => {
    const account = await signIn(provider)
    if (!account || account.preferences || !mockAccountMode()) return account
    const registered = await completeOnboarding({ hour: 8, notifications: false })
    if (!registered?.preferences) throw new Error('가입을 완료하지 못했어요.')
    return { ...registered, showNotificationPrompt: true }
  })

  function logIn(provider: Provider) {
    login.mutate(provider, {
      onSuccess: (account) =>
        onLogin(
          Boolean(account?.preferences),
          Boolean(account && 'showNotificationPrompt' in account),
        ),
    })
  }
  const [info, setInfo] = useState<InfoPage | null>(null)
  return (
    <AccountLayout className="bg-black pb-0">
      {withdrawn && (
        <div
          role="status"
          className="fixed inset-x-0 top-[calc(env(safe-area-inset-top)+1rem)] mx-auto flex w-fit max-w-full items-center gap-2 rounded-lg bg-gray-900 px-4 py-3 text-body-2 text-real-white"
        >
          <span
            aria-hidden="true"
            className="grid size-5 place-items-center rounded-full bg-lime text-fg-primary"
          >
            ✓
          </span>
          탈퇴가 완료되었어요. 그동안 고마웠어요
        </div>
      )}
      <div className="flex flex-1 flex-col px-5">
        <div className="flex min-h-[min(62dvh,529px)] flex-col items-center justify-center gap-4 text-center">
          <h1>
            <img src={loginLogo} width={120} height={81} alt="뜰각" />
          </h1>
          <p className="text-head-3 leading-[1.4] text-white">
            지금 뜨는 이슈를 오늘의 아이디어로
            <br />
            빌더들의 영감이 모이는 곳
          </p>
        </div>
        <div className="mt-auto pt-4 pb-[max(34px,env(safe-area-inset-bottom))]">
          {login.isError && (
            <p role="alert" className="mb-3 text-body-2 text-white">
              {login.error.message}
            </p>
          )}
          <div className="grid gap-3">
            <Button
              variant="kakao"
              className="rounded-[16px]"
              disabled={login.isPending}
              onClick={() => logIn('kakao')}
            >
              <span className="grid size-6 place-items-center">
                <img src={kakaoIcon} alt="" />
              </span>
              카카오로 로그인하기
            </Button>
            <Button
              variant="outline"
              className="rounded-[16px] border-transparent"
              disabled={login.isPending}
              onClick={() => logIn('apple')}
            >
              <span className="grid size-6 place-items-center">
                <img src={appleIcon} alt="" />
              </span>
              Apple로 로그인하기
            </Button>
          </div>
          <p className="mt-3 text-center text-body-3 text-gray-200/60">
            로그인하면{' '}
            <button className="underline" onClick={() => setInfo('이용약관')}>
              이용약관
            </button>
            과{' '}
            <button className="underline" onClick={() => setInfo('개인정보처리방침')}>
              개인정보처리방침
            </button>
            에 동의하게 돼요
          </p>
        </div>
      </div>
      <InfoDialog page={info} onClose={() => setInfo(null)} />
    </AccountLayout>
  )
}
