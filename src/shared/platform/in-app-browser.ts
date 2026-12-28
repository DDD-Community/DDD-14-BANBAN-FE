/**
 * 원문 글을 연다. 앱에서는 앱을 떠나지 않는 인앱 브라우저로 열어, 닫으면 보던 화면으로 돌아온다.
 * 웹에서는 새 탭으로 연다.
 */
export async function openInAppBrowser(url: string) {
  const { Capacitor } = await import('@capacitor/core')
  if (Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('Browser')) {
    const { Browser } = await import('@capacitor/browser')
    await Browser.open({ url })
    return
  }
  window.open(url, '_blank', 'noopener,noreferrer')
}
