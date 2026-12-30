import { act, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import * as api from './api'
import { LoginScreen } from './LoginScreen'

it('요청 중 중복 로그인을 막고 실패 후 다시 시도할 수 있다', async () => {
  let fail: (reason: Error) => void = () => {}
  const login = vi
    .spyOn(api, 'signIn')
    .mockImplementationOnce(
      () =>
        new Promise((_, reject) => {
          fail = reject
        }),
    )
    .mockResolvedValueOnce({ provider: 'apple', preferences: null })
  const onLogin = vi.fn()
  const { user } = renderWithProviders(<LoginScreen onLogin={onLogin} />)
  const apple = screen.getByRole('button', { name: 'Apple로 로그인하기' })
  await user.click(apple)
  await waitFor(() => expect(apple).toBeDisabled())
  expect(screen.getByRole('button', { name: '카카오로 로그인하기' })).toBeDisabled()
  await act(() => {
    fail(new Error('잠시 후 다시 시도해 주세요.'))
    return Promise.resolve()
  })
  expect(await screen.findByRole('alert')).toHaveTextContent('다시 시도')
  await user.click(apple)
  await waitFor(() => expect(onLogin).toHaveBeenCalledWith(false, false))
  expect(login).toHaveBeenCalledTimes(2)
})
