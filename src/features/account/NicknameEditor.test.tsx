import { fireEvent, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { ApiError } from '@/shared/api/client'
import { renderWithProviders } from '@/shared/test/render'
import { NicknameEditor } from './NicknameEditor'

function setup() {
  const persist = vi.fn<(value: string) => Promise<void>>().mockResolvedValue(undefined)
  const onSaved = vi.fn()
  const { user } = renderWithProviders(
    <NicknameEditor
      nickname="조용한 코끼리"
      persist={persist}
      onSaved={onSaved}
      onBack={vi.fn()}
    />,
  )
  const input = screen.getByRole('textbox', { name: '닉네임' })
  const save = screen.getByRole('button', { name: '변경하기' })
  const change = (value: string) => fireEvent.change(input, { target: { value } })
  return { input, save, change, user, persist, onSaved }
}

it('공백만 바꾸거나 금칙어를 입력하면 저장하지 않고 정상 단어는 정리한 값으로 저장한다', async () => {
  const { input, save, change, user, persist, onSaved } = setup()
  change('  조용한   코끼리  ')
  expect(input).toHaveAccessibleDescription('7/10')
  expect(save).toBeDisabled()
  change('ㅅ ㅂ')
  expect(screen.getByRole('alert')).toHaveTextContent('사용할 수 없는 표현')
  expect(save).toBeDisabled()
  await user.click(save)
  expect(persist).not.toHaveBeenCalled()
  change('   새끼   고양이  ')
  expect(screen.queryByRole('alert')).toBeNull()
  expect(input).toHaveAccessibleDescription('6/10')
  await user.click(save)
  await waitFor(() => expect(onSaved).toHaveBeenCalledOnce())
  expect(persist.mock.calls.map(([nickname]) => nickname)).toEqual(['새끼 고양이'])
})

it('한글 조합 중에는 오류를 숨기고 조합이 끝나면 길이 제한을 적용한다', () => {
  const { input, save, change } = setup()
  fireEvent.compositionStart(input)
  change('ㅅㅂ')
  expect(screen.queryByRole('alert')).toBeNull()
  expect(save).toBeDisabled()
  change('123456789가ㄴ')
  expect(input).toHaveValue('123456789가ㄴ')
  fireEvent.compositionEnd(input)
  expect(input).toHaveValue('123456789가')
  expect(input).toHaveAccessibleDescription('10/10')
  expect(save).toBeEnabled()
})

it('중복된 이름의 공백만 바꿔도 재전송하지 않고 다른 값을 입력하면 오류를 지운다', async () => {
  const { save, change, user, persist } = setup()
  persist.mockRejectedValueOnce(new ApiError(409, 'NICKNAME_ALREADY_EXISTS'))
  change('작은 새우')
  await user.click(save)
  expect(await screen.findByRole('alert')).toHaveTextContent('이미 사용 중인 닉네임이에요')
  change('  작은   새우 ')
  expect(save).toBeDisabled()
  change('다른 새우')
  expect(screen.queryByRole('alert')).toBeNull()
  expect(save).toBeEnabled()
})

it('일시적 서버 오류는 같은 이름으로 다시 시도할 수 있다', async () => {
  const { save, change, user, persist, onSaved } = setup()
  persist.mockRejectedValueOnce(new ApiError(503))
  change('새우123')
  await user.click(save)
  expect(await screen.findByRole('alert')).toHaveTextContent('다시 시도')
  await user.click(save)
  await waitFor(() => expect(onSaved).toHaveBeenCalledOnce())
})
