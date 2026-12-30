import { act, screen, waitFor } from '@testing-library/react'
import { it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import * as account from '@/features/account/public'
import * as native from '@/shared/platform/push'
import { PushNotifications } from './PushNotifications'
import * as api from './api'
const navigate = vi.hoisted(() => vi.fn())
vi.mock('@tanstack/react-router', () => ({ useNavigate: () => navigate }))
vi.mock('@/shared/platform/notification-permission', () => ({
  notificationPermission: () => Promise.resolve('granted'),
}))
let callbacks: Parameters<typeof native.watchPush>[0]
const refreshToken = vi.fn()
beforeEach(() => {
  vi.spyOn(native, 'watchPush').mockImplementation((handlers) => {
    callbacks = handlers
    return Promise.resolve({ refreshToken })
  })
  vi.spyOn(account, 'syncPushDevice').mockResolvedValue(undefined)
  vi.spyOn(api, 'markNotificationRead').mockResolvedValue(undefined)
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.clearAllMocks()
})
it('포그라운드 수신 후 배너를 눌러 해당 답글을 열고 읽음 처리한다', async () => {
  const { user, unmount } = renderWithProviders(<PushNotifications />)
  await waitFor(() => expect(refreshToken).toHaveBeenCalled())
  const data = {
    type: 'REPLY',
    notificationId: 'n',
    date: '2026-12-10',
    categoryId: '4',
    rank: '1',
    commentId: 'reply',
  }
  act(() => callbacks.received({ data, title: '새 답글', body: '본문' }))
  expect(screen.getByText('본문')).toBeVisible()
  await user.click(screen.getByRole('button', { name: /새 답글/ }))
  expect(navigate).toHaveBeenCalledWith({
    to: '/ideas/$ideaId',
    params: { ideaId: '4-2026-12-10-1' },
    search: { comment: 'reply' },
  })
  expect(vi.mocked(api.markNotificationRead).mock.calls[0]?.[0]).toBe('n')
  expect(screen.queryByText('본문')).not.toBeInTheDocument()
  const signal = vi.mocked(native.watchPush).mock.calls[0]![1]
  unmount()
  expect(signal.aborted).toBe(true)
})
it('배너 닫기는 읽지 않음으로 유지하고 시스템 알림 탭은 한 번만 이동한다', async () => {
  const { user } = renderWithProviders(<PushNotifications />)
  await waitFor(() => expect(refreshToken).toHaveBeenCalled())
  const message = {
    data: { type: 'DAILY_IDEA', notificationId: 'abc', date: '2026-12-10' },
    title: '오늘의 새 아이디어',
  }
  act(() => callbacks.received(message))
  await user.click(screen.getByRole('button', { name: '알림 닫기' }))
  expect(api.markNotificationRead).not.toHaveBeenCalled()
  act(() => {
    callbacks.opened(message)
    callbacks.opened(message)
  })
  expect(navigate).toHaveBeenCalledExactlyOnceWith({ to: '/home', search: { date: '2026-12-10' } })
  await waitFor(() => expect(api.markNotificationRead).toHaveBeenCalledOnce())
})
