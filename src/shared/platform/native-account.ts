interface NativeAccountPlugin {
  finishLaunch(): Promise<void>
  login(): Promise<{ idToken: string }>
  loginWithApple(): Promise<{ idToken: string }>
  readSession(): Promise<{ value: string } | undefined>
  writeSession(options: { value: string }): Promise<void>
  clearSession(): Promise<void>
}

export async function nativeAccount() {
  const { Capacitor, registerPlugin } = await import('@capacitor/core')
  if (Capacitor.getPlatform() !== 'ios' || !Capacitor.isPluginAvailable('NativeAccount')) {
    throw new Error('소셜 로그인은 iOS 앱에서 지원해요.')
  }
  const plugin = registerPlugin<NativeAccountPlugin>('NativeAccount')
  // Capacitor Proxy는 then 접근도 네이티브 메서드로 취급한다.
  // async 반환값으로 직접 넘기면 Promise가 해결되지 않으므로 일반 객체로 감싼다.
  return {
    finishLaunch: () => plugin.finishLaunch(),
    login: () => plugin.login(),
    loginWithApple: () => plugin.loginWithApple(),
    readSession: () => plugin.readSession(),
    writeSession: (options: { value: string }) => plugin.writeSession(options),
    clearSession: () => plugin.clearSession(),
  } satisfies NativeAccountPlugin
}

export async function supportsNativeAccount() {
  const { Capacitor } = await import('@capacitor/core')
  return Capacitor.getPlatform() === 'ios' && Capacitor.isPluginAvailable('NativeAccount')
}
