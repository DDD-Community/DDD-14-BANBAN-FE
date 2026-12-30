import { useState } from 'react'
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
    if (error.status === 409) return '이미 사용 중인 닉네임이에요'
    if (error.status === 400 || error.status === 422)
      return '사용할 수 없는 닉네임이에요. 다른 닉네임을 입력해 주세요.'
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
  const original = normalizeNickname(nickname)
  const [draft, setDraft] = useState(original)
  const [composing, setComposing] = useState(false)
  const save = useMutation({ mutationFn: persist, onSuccess: onSaved })
  const value = normalizeNickname(draft)
  const invalid = nicknameError(value)
  const error = save.variables === value ? save.error : null
  const message = !composing && value && (error ? saveError(error) : invalid)
  const rejected = error instanceof ApiError && [400, 409, 422].includes(error.status)
  const cannotSave =
    composing || Boolean(invalid) || value === original || rejected || save.isPending

  return (
    <AccountLayout className="bg-gray-50">
      <Header title="닉네임 변경" align="center" onBack={save.isPending ? undefined : onBack} />
      <form
        className="grid gap-4 px-5 pt-5"
        onSubmit={(event) => {
          event.preventDefault()
          if (!cannotSave) save.mutate(value)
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
              placeholder="닉네임을 입력해주세요"
              onChange={(event) => {
                const next = event.currentTarget.value
                setDraft(composing ? next : limitNicknameInput(next))
              }}
              onCompositionStart={() => setComposing(true)}
              onCompositionEnd={(event) => {
                setComposing(false)
                setDraft(limitNicknameInput(event.currentTarget.value))
              }}
              onBlur={() => setDraft(value)}
              autoComplete="nickname"
              aria-invalid={Boolean(message)}
              aria-describedby={message ? 'nickname-error nickname-count' : 'nickname-count'}
              className="min-h-12 min-w-0 flex-1 text-body-1 outline-none"
            />
            {draft && (
              <IconButton
                type="button"
                icon="close"
                label="닉네임 지우기"
                disabled={save.isPending}
                onClick={() => setDraft('')}
              />
            )}
          </div>
          <div className="flex items-start gap-2 text-caption">
            {message && (
              <p id="nickname-error" role="alert" className="text-red">
                {message}
              </p>
            )}
            <span id="nickname-count" className="ml-auto shrink-0 text-fg-secondary">
              {[...value].length}/{nicknameMaxLength}
            </span>
          </div>
        </div>
        <Button type="submit" variant="primary" disabled={cannotSave}>
          변경하기
        </Button>
      </form>
    </AccountLayout>
  )
}
