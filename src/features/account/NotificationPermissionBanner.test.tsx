import { it, expect, vi, afterEach } from 'vitest'
import { screen, waitFor, fireEvent } from '@testing-library/react'
import type { Session } from './model'
import { sessionOptions } from './queries'
import { createTestQueryClient, renderWithProviders } from '@/shared/test/render'
import { NotificationPermissionBanner } from './NotificationPermissionBanner'
import * as permission from '@/shared/platform/notification-permission'
vi.mock('@/shared/platform/notification-permission', () => ({
  notificationPermission: vi.fn(),
  openNotificationSettings: vi.fn(),
  requestNotificationOptIn: vi.fn(),
}))
afterEach(() => vi.resetAllMocks())
it('거부 상태에서는 설정을 열고 복귀 후 다시 검사해 배너를 숨긴다', async () => {
  vi.mocked(permission.notificationPermission).mockResolvedValue('denied')
  const { user } = renderWithProviders(<NotificationPermissionBanner />)
  await user.click(await screen.findByRole('button', { name: /설정 열기/ }))
  expect(permission.openNotificationSettings).toHaveBeenCalledOnce()
  expect(permission.requestNotificationOptIn).not.toHaveBeenCalled()
  vi.mocked(permission.notificationPermission).mockResolvedValue('granted')
  fireEvent(document, new Event('visibilitychange'))
  await waitFor(() => expect(screen.queryByText('기기 알림이 꺼져 있어요')).not.toBeInTheDocument())
})

it('기기 권한이 있고 두 알림이 모두 꺼졌을 때 앱의 알림 설정으로 이동한다', async () => {
  vi.mocked(permission.notificationPermission).mockResolvedValue('granted')
  const queryClient = createTestQueryClient()
  queryClient.setQueryData(sessionOptions.queryKey, (): Session => ({
    provider: 'apple',
    preferences: { notifications: false, replyNotifications: false, hour: 8 },
  }))
  const onOpenSettings = vi.fn()
  const { user } = renderWithProviders(
    <NotificationPermissionBanner onOpenSettings={onOpenSettings} />,
    { queryClient },
  )
  await user.click(await screen.findByRole('button', { name: /알림 설정/ }))
  expect(onOpenSettings).toHaveBeenCalledOnce()
  expect(permission.openNotificationSettings).not.toHaveBeenCalled()
})
