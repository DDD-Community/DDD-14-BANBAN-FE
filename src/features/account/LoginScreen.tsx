import { useState } from 'react'
import { Button } from '@/shared/ui/button/Button'
import { AccountLayout } from './AccountLayout'
import { InfoDialog, type InfoPage } from './InfoDialog'
import { signIn } from './api'
import { useAccountMutation } from './queries'

export function LoginScreen({
  onLogin,
  withdrawn = false,
}: {
  onLogin: (onboarded: boolean) => void
  withdrawn?: boolean
}) {
  const login = useAccountMutation(signIn)
  const [info, setInfo] = useState<InfoPage | null>(null)
  return (
    <AccountLayout>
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
        <div className="pt-[clamp(5rem,24dvh,14rem)]">
          <h1 className="font-sans text-[clamp(54px,15vw,64px)] leading-none font-black tracking-[-0.09em] text-real-black">
            뜰각
          </h1>
          <p className="mt-6 text-body-2 text-fg-secondary">지금 뜨는 키워드를 내 아이디어로</p>
        </div>
        <div className="mt-auto pt-12 pb-[clamp(32px,9dvh,80px)]">
          {login.isError && (
            <p role="alert" className="mb-3 text-body-2">
              {login.error.message}
            </p>
          )}
          <div className="grid gap-3">
            <Button
              variant="kakao"
              leftIcon="kakao-talk"
              disabled={login.isPending}
              onClick={() =>
                login.mutate('kakao', {
                  onSuccess: (account) => onLogin(Boolean(account?.preferences)),
                })
              }
            >
              카카오로 로그인하기
            </Button>
            <Button
              variant="black"
              leftIcon="apple"
              disabled={login.isPending}
              onClick={() =>
                login.mutate('apple', {
                  onSuccess: (account) => onLogin(Boolean(account?.preferences)),
                })
              }
            >
              Apple로 로그인하기
            </Button>
          </div>
          <p className="mt-3 text-center text-body-3 text-fg-tertiary">
            로그인하면 <button onClick={() => setInfo('이용약관')}>이용약관</button>과{' '}
            <button onClick={() => setInfo('개인정보처리방침')}>개인정보처리방침</button>에 동의하게
            돼요
          </p>
        </div>
      </div>
      <InfoDialog page={info} onClose={() => setInfo(null)} />
    </AccountLayout>
  )
}
