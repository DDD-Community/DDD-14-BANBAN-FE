import { useState } from 'react'
import { Button } from '@/shared/ui/button/Button'
import { Header } from '@/shared/ui/header/Header'
import { IconButton } from '@/shared/ui/icon-button/IconButton'
import { AccountLayout, FormFooter } from './AccountLayout'

export function NicknameEditor({
  nickname,
  onBack,
  onSave,
}: {
  nickname: string
  onBack: () => void
  onSave: (value: string) => void
}) {
  const [draft, setDraft] = useState(nickname)
  const [checked, setChecked] = useState(false)
  const value = draft.trim()
  const length = [...value].length
  const error =
    length < 2 || length > 10
      ? '닉네임을 2~10자로 입력해 주세요.'
      : /\s/u.test(value)
        ? '닉네임에 공백을 넣을 수 없어요.'
        : ''

  return (
    <AccountLayout>
      <Header title="닉네임 변경" align="center" onBack={onBack} />
      <form
        className="flex flex-1 flex-col"
        onSubmit={(event) => {
          event.preventDefault()
          setChecked(true)
          if (!error && value !== nickname) onSave(value)
        }}
      >
        <div className="grid gap-2 px-5 pt-6">
          <label htmlFor="nickname" className="text-head-3">
            닉네임
          </label>
          <div className="flex items-center rounded-lg border border-gray-200 px-3 focus-within:border-fg-primary">
            <input
              id="nickname"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              autoComplete="nickname"
              aria-invalid={checked && Boolean(error)}
              aria-describedby="nickname-help"
              className="min-h-12 min-w-0 flex-1 text-body-1 outline-none"
            />
            {draft && (
              <IconButton
                type="button"
                icon="close"
                label="닉네임 지우기"
                onClick={() => setDraft('')}
              />
            )}
          </div>
          <p id="nickname-help" className="text-body-3 text-fg-tertiary">
            공백 없이 2~10자로 입력해 주세요. 미리보기에서만 적용돼요.
          </p>
          {checked && error && (
            <p role="alert" className="text-body-3 text-red-600">
              {error}
            </p>
          )}
        </div>
        <FormFooter>
          <Button type="submit" variant="black" disabled={value === nickname}>
            저장하기
          </Button>
        </FormFooter>
      </form>
    </AccountLayout>
  )
}
