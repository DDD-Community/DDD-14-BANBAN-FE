import { screen, waitFor } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import * as account from '@/features/account/public'
import { ApiError } from '@/shared/api/client'
import { renderWithProviders } from '@/shared/test/render'
import { TryCards } from './TryCards'

beforeEach(() => {
  sessionStorage.clear()
  vi.stubEnv('VITE_ACCOUNT_DEMO', 'true')
  return () => vi.unstubAllEnvs()
})

function setup() {
  const onNotify = vi.fn()
  return {
    onNotify,
    ...renderWithProviders(<TryCards ideaId="4-2026-12-27-1" onNotify={onNotify} />),
  }
}

it('유저로와 빌더로를 둘 다 고를 수 있고, 다시 누르면 풀린다', async () => {
  const { user } = setup()

  await user.click(await screen.findByRole('button', { name: '유저로 사용하고 싶어요, 12명' }))
  await user.click(screen.getByRole('button', { name: '빌더로 만들어보고 싶어요, 11명' }))
  await waitFor(() => expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(2))

  await user.click(screen.getByRole('button', { name: '유저로 사용하고 싶어요, 13명' }))
  expect(
    await screen.findByRole('button', { name: '유저로 사용하고 싶어요, 12명', pressed: false }),
  ).toBeInTheDocument()
})

it('실패하면 되돌리고 알린다', async () => {
  const { user, onNotify } = setup()
  const card = await screen.findByRole('button', { name: '유저로 사용하고 싶어요, 12명' })
  vi.spyOn(account, 'contentRequest').mockRejectedValue(new ApiError(500))

  await user.click(card)

  await waitFor(() => expect(onNotify).toHaveBeenCalledOnce())
  expect(card).toHaveAttribute('aria-pressed', 'false')
  expect(card).toHaveTextContent('12')
})

it('실제 서버에서는 카드는 보이고, 누르면 준비 중이라고만 알린다', async () => {
  vi.stubEnv('VITE_ACCOUNT_DEMO', 'false')
  const request = vi.spyOn(account, 'contentRequest')
  const { user, onNotify } = setup()

  await user.click(screen.getByRole('button', { name: '유저로 사용하고 싶어요' }))
  await user.click(screen.getByRole('button', { name: '빌더로 만들어보고 싶어요' }))

  expect(onNotify.mock.calls).toEqual([
    ['아직 준비 중이에요', true],
    ['아직 준비 중이에요', true],
  ])
  expect(request).not.toHaveBeenCalled()
})
