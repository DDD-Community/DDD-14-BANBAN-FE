import { useState } from 'react'
import { Header } from '@/shared/ui/header/Header'
import { Button } from '@/shared/ui/button/Button'
import { AccountLayout, FormFooter } from './AccountLayout'
import { withdrawAccount } from './api'
import { useAccountMutation } from './queries'
import { withdrawalReasons, type WithdrawalReason } from './withdrawal'

const notices = [
  '보관함에 저장한 아이디어가 모두 삭제돼요',
  '관심 분야 · 받는 시간 설정이 삭제되고 매일 오던 알림도 더 이상 오지 않아요',
  '다시 가입해도 이전 데이터는 복원되지 않아요',
  '탈퇴는 바로 처리되며 되돌릴 수 없어요',
]

export function WithdrawalScreen({
  step,
  onBack,
  onNext,
  onComplete,
}: {
  step: 'notice' | 'survey'
  onBack: () => void
  onNext: () => void
  onComplete: () => void | Promise<void>
}) {
  const [agreed, setAgreed] = useState(false)
  const [reasons, setReasons] = useState<WithdrawalReason[]>([])
  const [comment, setComment] = useState('')
  // 탈퇴 완료 화면으로 이동한 뒤 세션을 비워 인증 가드의 로그인 이동과 겹치지 않게 한다.
  const withdraw = useAccountMutation(withdrawAccount, onComplete)
  const other = reasons.includes('other')

  function toggleReason(reason: WithdrawalReason) {
    setReasons((selected) =>
      selected.includes(reason)
        ? selected.filter((item) => item !== reason)
        : [...selected, reason],
    )
  }

  return (
    <AccountLayout>
      <Header title="회원 탈퇴" align="center" onBack={withdraw.isPending ? undefined : onBack} />
      {step === 'notice' ? (
        <>
          <section className="px-5 pt-3">
            <h2 className="text-head-1">
              탈퇴하기 전에 아래 정보를
              <br />
              확인해 주세요
            </h2>
            <ul className="mt-6 grid list-disc gap-4 rounded-lg bg-white py-6 pr-5 pl-10 text-body-2 text-fg-secondary marker:text-gray-300">
              {notices.map((notice) => (
                <li key={notice}>{notice}</li>
              ))}
            </ul>
            <label className="relative mt-5 flex min-h-11 items-center gap-4 px-2 text-body-2-b">
              <input
                type="checkbox"
                className="peer absolute inset-0 z-10 m-0 size-full cursor-pointer opacity-0"
                checked={agreed}
                onChange={(event) => setAgreed(event.target.checked)}
              />
              <span
                aria-hidden="true"
                className="grid size-6 shrink-0 place-items-center rounded-full border border-gray-300 text-transparent peer-checked:border-lime peer-checked:bg-lime peer-checked:text-fg-primary peer-focus-visible:outline-2"
              >
                ✓
              </span>
              탈퇴하면 활동 내역이 삭제되며 복구할 수 없다는 점을 확인하고 동의합니다.
            </label>
          </section>
          <FormFooter>
            <Button variant="black" disabled={!agreed} onClick={onNext}>
              다음
            </Button>
          </FormFooter>
        </>
      ) : (
        <>
          <section className="px-5 pt-3">
            <h2 className="text-head-1">뜰각을 떠나는 이유를 알려주세요</h2>
            <p className="mt-2 text-body-1 text-fg-secondary">
              선택하지 않고 바로 탈퇴해도 괜찮아요
            </p>
            <fieldset disabled={withdraw.isPending} className="mx-2 mt-8 grid gap-3">
              <legend className="sr-only">탈퇴 사유 (복수 선택)</legend>
              {(Object.keys(withdrawalReasons) as WithdrawalReason[]).map((reason) => (
                <label key={reason} className="relative">
                  <input
                    type="checkbox"
                    className="peer absolute inset-0 z-10 m-0 size-full cursor-pointer opacity-0"
                    checked={reasons.includes(reason)}
                    onChange={() => toggleReason(reason)}
                  />
                  <span className="flex min-h-14 items-center rounded-lg border border-transparent bg-white px-4 text-body-1 peer-checked:border-fg-primary peer-focus-visible:outline-2">
                    {withdrawalReasons[reason]}
                  </span>
                </label>
              ))}
              {other && (
                <div>
                  <textarea
                    aria-label="기타 탈퇴 사유"
                    maxLength={100}
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    placeholder="어떤 점이 불편했나요? (선택 · 100자 이내)"
                    className="block min-h-24 w-full resize-none rounded-lg border border-fg-primary bg-white p-4 text-body-2 placeholder:text-fg-disabled"
                  />
                  <p className="mt-1 text-right text-body-3">{comment.length}/100</p>
                </div>
              )}
            </fieldset>
          </section>
          <FormFooter>
            {withdraw.isError && (
              <p role="alert" className="text-body-2">
                {withdraw.error.message}
              </p>
            )}
            <Button
              variant="black"
              disabled={withdraw.isPending}
              onClick={() => withdraw.mutate({ reasons, comment: other ? comment.trim() : '' })}
            >
              탈퇴하기
            </Button>
          </FormFooter>
        </>
      )}
    </AccountLayout>
  )
}
