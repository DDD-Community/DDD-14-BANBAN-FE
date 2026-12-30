import { screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import * as api from './api'
import { NotificationsScreen } from './NotificationsScreen'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})

it('앱에서 알림이 없으면 준비 중 문구나 예시 목록 없이 빈 알림함을 보여 준다', async () => {
  vi.stubEnv('MODE', 'app')
  vi.spyOn(api, 'fetchNotifications').mockResolvedValue([])
  const onBack = vi.fn()
  const { user } = renderWithProviders(<NotificationsScreen onBack={onBack} />)

  expect(screen.getByRole('heading', { name: '알림함' })).toBeInTheDocument()
  expect(await screen.findByText('아직 알림이 없어요')).toBeInTheDocument()
  expect(screen.queryByText(/준비 중/)).not.toBeInTheDocument()
  expect(screen.queryByRole('list')).not.toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: '뒤로 가기' }))
  expect(onBack).toHaveBeenCalledOnce()
})

it('실패를 빈 화면으로 표시하지 않고 다시 시도한다', async () => {
  vi.spyOn(api, 'fetchNotifications')
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce([])
  const { user } = renderWithProviders(<NotificationsScreen onBack={vi.fn()} />)
  expect(screen.getByRole('status')).toBeInTheDocument()
  expect(await screen.findByRole('alert')).toHaveTextContent('알림을 불러오지 못했어요')
  expect(screen.queryByText('아직 알림이 없어요')).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: '다시 시도' }))
  expect(await screen.findByText('아직 알림이 없어요')).toBeInTheDocument()
})

it('알림을 받는 동안 목록 자리만 로딩 상태로 두고 뒤로 갈 수 있다', async () => {
  vi.spyOn(api, 'fetchNotifications').mockImplementation(() => new Promise(() => {}))
  const onBack = vi.fn()
  const { user } = renderWithProviders(<NotificationsScreen onBack={onBack} />)
  expect(screen.getByRole('heading', { name: '알림함' })).toBeVisible()
  expect(screen.getByRole('status', { name: '알림 불러오는 중' })).toBeVisible()
  expect(screen.queryByText(/불러오는 중|아직 알림이 없어요/)).toBeNull()
  await user.click(screen.getByRole('button', { name: '뒤로 가기' }))
  expect(onBack).toHaveBeenCalledOnce()
})
