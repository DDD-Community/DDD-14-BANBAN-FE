import { useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { cn } from '@/shared/lib/cn'
import { ApiError } from '@/shared/api/client'
import { Button } from '@/shared/ui/button/Button'
import { Header } from '@/shared/ui/header/Header'
import { IconButton } from '@/shared/ui/icon-button/IconButton'
import { AccountLayout } from './AccountLayout'
import { limitNicknameInput, nicknameError, nicknameMaxLength, normalizeNickname } from './nickname'

function saveError(error: Error) {
  if (error instanceof ApiError) {
    if (error.status === 409) return '이미 사용 중인 닉네임이에요.'
    if (error.status === 400 || error.status === 422)
      return '사용할 수 없는 표현이 포함되어 있어요. 다른 닉네임을 입력해 주세요.'
  }
  return '닉네임을 변경하지 못했어요. 다시 시도해 주세요.'
}

export function NicknameEditor({
  nickname,
  onBack,
  persist,
  onSaved,
}: {
  nickname: string
  onBack: () => void
  persist: (value: string) => Promise<void>
  onSaved: () => void
}) {
  const [draft, setDraft] = useState(nickname)
  const composing = useRef(false)
  const save = useMutation({ mutationFn: persist, onSuccess: onSaved })
  const value = normalizeNickname(draft)
  const invalid = nicknameError(value)
  const message = save.isError ? saveError(save.error) : draft && invalid
  const rejected = save.error instanceof ApiError && [400, 409, 422].includes(save.error.status)
  const cannotSave = Boolean(invalid) || value === nickname || rejected || save.isPending

  function update(next: string) {
    if (save.isError) save.reset()
    setDraft(composing.current ? next : limitNicknameInput(next))
  }

  return (
    <AccountLayout className="bg-gray-50">
      <Header title="닉네임 변경" align="center" onBack={save.isPending ? undefined : onBack} />
      <form
        className="grid gap-4 px-5 pt-5"
        onSubmit={(event) => {
          event.preventDefault()
          if (!composing.current && !cannotSave) save.mutate(value)
        }}
      >
        <div className="grid gap-2">
          <label htmlFor="nickname" className="text-body-2">
            닉네임
          </label>
          <div
            className={cn(
              'flex items-center rounded-lg border bg-real-white px-3',
              message ? 'border-red' : 'border-gray-200 focus-within:border-fg-primary',
            )}
          >
            <input
              id="nickname"
              value={draft}
              disabled={save.isPending}
              onChange={(event) => update(event.target.value)}
              onCompositionStart={() => {
                composing.current = true
              }}
              onCompositionEnd={(event) => {
                composing.current = false
                update(event.currentTarget.value)
              }}
              autoComplete="nickname"
              aria-invalid={Boolean(message)}
              aria-describedby={
                message ? 'nickname-error nickname-count' : 'nickname-help nickname-count'
              }
              className="min-h-12 min-w-0 flex-1 text-body-1 outline-none"
            />
            {draft && (
              <IconButton
                type="button"
                icon="close"
                label="닉네임 지우기"
                disabled={save.isPending}
                onClick={() => update('')}
              />
            )}
          </div>
          <div className="flex min-h-5 items-start justify-between gap-2 text-body-3">
            {message ? (
              <p id="nickname-error" role="alert" className="text-red">
                {message}
              </p>
            ) : (
              <p id="nickname-help" className="text-fg-tertiary">
                2~10자, 한글·영문·숫자와 단어 사이 공백을 사용할 수 있어요.
              </p>
            )}
            <span id="nickname-count" className="shrink-0 text-fg-tertiary">
              {[...value].length}/{nicknameMaxLength}
            </span>
          </div>
        </div>
        <Button type="submit" variant="black" disabled={cannotSave}>
          변경하기
        </Button>
      </form>
    </AccountLayout>
  )
}
