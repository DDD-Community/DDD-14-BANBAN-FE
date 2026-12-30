import { Capacitor } from '@capacitor/core'
import type { PermissionStatus } from '@capacitor/local-notifications'
import { screen, waitFor } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import * as api from './api'
import { mockSignupDefaults } from './auth-payload'
import { OnboardingScreen } from './OnboardingScreen'

const permissions = vi.hoisted(() => ({
  checkPermissions: vi.fn<() => Promise<PermissionStatus>>(),
  requestPermissions: vi.fn<() => Promise<PermissionStatus>>(),
}))
vi.mock('@capacitor/local-notifications', () => ({ LocalNotifications: permissions }))

beforeEach(() => {
  vi.clearAllMocks()
  vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true)
  vi.spyOn(Capacitor, 'isPluginAvailable').mockReturnValue(true)
  vi.spyOn(api, 'completeOnboarding').mockImplementation((preferences) =>
    Promise.resolve({
      provider: 'apple',
      preferences: { ...mockSignupDefaults, ...preferences },
    }),
  )
})

async function openNotificationDialog() {
  const onDone = vi.fn()
  const { user } = renderWithProviders(<OnboardingScreen onDone={onDone} />)
  await user.click(screen.getByRole('radio', { name: '게임' }))
  await user.click(screen.getByRole('button', { name: '다음' }))
  await user.click(screen.getByRole('radio', { name: /실용적인 툴/ }))
  await user.click(screen.getByRole('button', { name: '다음' }))
  await user.click(screen.getByRole('button', { name: '시작하기' }))
  expect(permissions.checkPermissions).not.toHaveBeenCalled()
  return { user, onDone }
}

it.each(['granted', 'denied'] as const)(
  '시스템 응답 %s를 기다린 뒤 수신 여부를 저장한다',
  async (display) => {
    permissions.checkPermissions.mockResolvedValue({ display: 'prompt' })
    let answer!: () => void
    permissions.requestPermissions.mockImplementation(
      () =>
        new Promise((resolve) => {
          answer = () => resolve({ display })
        }),
    )
    const { user, onDone } = await openNotificationDialog()
    await user.click(screen.getByRole('button', { name: '허용' }))
    await waitFor(() => expect(permissions.requestPermissions).toHaveBeenCalledOnce())
    expect(screen.getByRole('button', { name: '허용 안 함' })).toBeDisabled()
    expect(api.completeOnboarding).not.toHaveBeenCalled()
    answer()
    await waitFor(() => expect(onDone).toHaveBeenCalledOnce())
    expect(api.completeOnboarding).toHaveBeenCalledWith({
      topic: 'game',
      purpose: 'tool',
      hour: 8,
      notifications: display === 'granted',
    })
  },
)

it.each(['granted', 'denied'] as const)(
  '기존 권한 %s이면 다시 요청하지 않는다',
  async (display) => {
    permissions.checkPermissions.mockResolvedValue({ display })
    const { user, onDone } = await openNotificationDialog()
    await user.click(screen.getByRole('button', { name: '허용' }))
    await waitFor(() => expect(onDone).toHaveBeenCalledOnce())
    expect(permissions.requestPermissions).not.toHaveBeenCalled()
    expect(api.completeOnboarding).toHaveBeenCalledWith(
      expect.objectContaining({ notifications: display === 'granted' }),
    )
  },
)

it('웹의 허용은 기기 권한 요청 없이 수신 선택을 저장한다', async () => {
  vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(false)
  const { user, onDone } = await openNotificationDialog()
  await user.click(screen.getByRole('button', { name: '허용' }))
  await waitFor(() => expect(onDone).toHaveBeenCalledOnce())
  expect(permissions.checkPermissions).not.toHaveBeenCalled()
  expect(api.completeOnboarding).toHaveBeenCalledWith(
    expect.objectContaining({ notifications: true }),
  )
})

it('권한 조회 실패 후 허용 안 함으로 온보딩을 완료할 수 있다', async () => {
  permissions.checkPermissions.mockRejectedValue(new Error('bridge unavailable'))
  const { user, onDone } = await openNotificationDialog()
  await user.click(screen.getByRole('button', { name: '허용' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('알림 권한을 확인하지 못했어요')
  expect(api.completeOnboarding).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: '허용 안 함' }))
  await waitFor(() => expect(onDone).toHaveBeenCalledOnce())
  expect(permissions.checkPermissions).toHaveBeenCalledOnce()
  expect(permissions.requestPermissions).not.toHaveBeenCalled()
  expect(api.completeOnboarding).toHaveBeenCalledWith(
    expect.objectContaining({ notifications: false }),
  )
})
