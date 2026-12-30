import { expect, it, vi } from 'vitest'
import { watchPush } from './push'

const native = vi.hoisted(() => ({
  platform: 'web',
  listeners: new Map<string, (event: unknown) => void>(),
  remove: vi.fn(),
}))
vi.mock('@capacitor/core', () => ({
  Capacitor: { getPlatform: () => native.platform, isPluginAvailable: () => true },
  registerPlugin: () => ({
    getToken: () => Promise.resolve({ token: 'fcm' }),
    addListener: (event: string, listener: (event: unknown) => void) => {
      native.listeners.set(event, listener)
      return Promise.resolve({ remove: native.remove })
    },
  }),
}))

it('웹에서는 등록하지 않고 iOS에서는 APNs 준비 뒤 FCM 토큰만 전달한다', async () => {
  const controller = new AbortController()
  const events = { ready: vi.fn(), token: vi.fn(), received: vi.fn(), opened: vi.fn() }
  expect(await watchPush(events, controller.signal)).toBeUndefined()
  expect(native.listeners.size).toBe(0)
  native.platform = 'ios'
  const bridge = await watchPush(events, controller.signal)
  native.listeners.get('apnsTokenReceived')!({ token: 'apns' })
  expect(events.ready).toHaveBeenCalledOnce()
  expect(events.token).not.toHaveBeenCalled()
  await bridge?.refreshToken()
  expect(events.token).toHaveBeenCalledExactlyOnceWith({ token: 'fcm', platform: 'IOS' })
  const notification = { title: '푸시' }
  const action = native.listeners.get('notificationActionPerformed')!
  action({ notification, actionId: 'dismiss' })
  expect(events.opened).not.toHaveBeenCalled()
  action({ notification, actionId: 'tap' })
  expect(events.opened).toHaveBeenCalledWith(notification)
  controller.abort()
  expect(native.remove).toHaveBeenCalledTimes(4)
  action({ notification, actionId: 'tap' })
  native.listeners.get('tokenReceived')!({ token: 'late' })
  expect(events.opened).toHaveBeenCalledOnce()
  expect(events.token).toHaveBeenCalledOnce()
})
