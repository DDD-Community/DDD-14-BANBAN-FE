/** 웹에서는 수신 선택을 유지하고, 앱에서는 기기의 표시 권한 결과를 사용한다. */
export async function requestNotificationOptIn(): Promise<boolean> {
  const { Capacitor } = await import('@capacitor/core')
  if (!Capacitor.isNativePlatform()) return true
  if (!Capacitor.isPluginAvailable('LocalNotifications')) {
    throw new Error('이 앱에서는 알림 권한을 요청할 수 없어요. ‘허용 안 함’으로 계속해 주세요.')
  }

  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications')
    const { display } = await LocalNotifications.checkPermissions()
    if (display === 'prompt' || display === 'prompt-with-rationale') {
      return (await LocalNotifications.requestPermissions()).display === 'granted'
    }
    return display === 'granted'
  } catch (cause) {
    throw new Error('기기의 알림 권한을 확인하지 못했어요. 다시 시도해 주세요.', { cause })
  }
}

export async function notificationPermission() {
  const { Capacitor } = await import('@capacitor/core')
  if (!Capacitor.isNativePlatform() || !Capacitor.isPluginAvailable('LocalNotifications'))
    return null
  const { LocalNotifications } = await import('@capacitor/local-notifications')
  return (await LocalNotifications.checkPermissions()).display
}

export async function openNotificationSettings() {
  const { Capacitor } = await import('@capacitor/core')
  if (!Capacitor.isNativePlatform() || !Capacitor.isPluginAvailable('NativeSettings'))
    throw new Error('설정을 열 수 없어요.')
  const { NativeSettings, AndroidSettings, IOSSettings } = await import('capacitor-native-settings')
  const { status } = await NativeSettings.open({
    optionAndroid: AndroidSettings.AppNotification,
    optionIOS: IOSSettings.AppNotification,
  })
  if (!status) throw new Error('설정을 열 수 없어요.')
}
