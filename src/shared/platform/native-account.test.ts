import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nativeAccount, supportsNativeAccount } from './native-account'

const bridge = vi.hoisted(() => ({
  getPlatform: vi.fn(),
  isPluginAvailable: vi.fn(),
  then: vi.fn(),
  finishLaunch: vi.fn(),
  login: vi.fn(),
  loginWithApple: vi.fn(),
  readSession: vi.fn(),
  writeSession: vi.fn(),
  clearSession: vi.fn(),
}))

vi.mock('@capacitor/core', () => ({
  Capacitor: bridge,
  registerPlugin: () =>
    new Proxy(
      {},
      {
        get: (_target, key) => (key === 'then' ? bridge.then : bridge[key as keyof typeof bridge]),
      },
    ),
}))

beforeEach(() => {
  vi.resetAllMocks()
  bridge.getPlatform.mockReturnValue('ios')
  bridge.isPluginAvailable.mockReturnValue(true)
})

describe('네이티브 계정 브리지', () => {
  it('플러그인의 then을 호출하지 않고 로그인·세션 메서드를 전달한다', async () => {
    bridge.login.mockResolvedValue({ idToken: 'kakao-token' })
    bridge.loginWithApple.mockResolvedValue({ idToken: 'apple-token' })
    bridge.readSession.mockResolvedValue({ value: 'session' })
    const native = await nativeAccount()
    expect(bridge.then).not.toHaveBeenCalled()
    await expect(native.login()).resolves.toEqual({ idToken: 'kakao-token' })
    await expect(native.loginWithApple()).resolves.toEqual({ idToken: 'apple-token' })
    await expect(native.readSession()).resolves.toEqual({ value: 'session' })
    await native.writeSession({ value: 'next-session' })
    expect(bridge.writeSession).toHaveBeenCalledWith({ value: 'next-session' })
    await native.finishLaunch()
    expect(bridge.finishLaunch).toHaveBeenCalledOnce()
    await native.clearSession()
    expect(bridge.clearSession).toHaveBeenCalledOnce()
  }, 1000)

  it('네이티브 로그인 취소를 호출자에게 전달해 로딩을 끝낼 수 있게 한다', async () => {
    bridge.login.mockRejectedValue(new Error('로그인 취소'))
    await expect((await nativeAccount()).login()).rejects.toThrow('로그인 취소')
  })

  it('웹 또는 플러그인이 없는 앱에서는 미지원 오류를 반환한다', async () => {
    bridge.getPlatform.mockReturnValue('web')
    await expect(supportsNativeAccount()).resolves.toBe(false)
    await expect(nativeAccount()).rejects.toThrow('iOS 앱')
    bridge.getPlatform.mockReturnValue('ios')
    bridge.isPluginAvailable.mockReturnValue(false)
    await expect(supportsNativeAccount()).resolves.toBe(false)
    await expect(nativeAccount()).rejects.toThrow('iOS 앱')
  })
})
