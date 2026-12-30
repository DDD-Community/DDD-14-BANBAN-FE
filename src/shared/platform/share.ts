export type ShareResult = 'shared' | 'copied' | 'cancelled'

interface ShareContent {
  title: string
  text: string
  /** 같이 보낼 주소. 없으면 글만 보낸다 */
  url?: string
}

/** 브라우저는 AbortError, Capacitor는 'Share canceled'로 알린다 */
function isCancelled(error: unknown) {
  const { name, message } = error as Partial<Error>
  return name === 'AbortError' || message === 'Share canceled'
}

/**
 * 휴대폰 기본 공유 창을 연다.
 * 안드로이드 웹뷰에는 Web Share API가 없어 앱에서는 네이티브 공유 창을 쓴다.
 * 공유 창이 없는 데스크톱 브라우저에서는 글을 클립보드에 복사한다.
 */
export async function openShareSheet(content: ShareContent): Promise<ShareResult> {
  const { Capacitor } = await import('@capacitor/core')
  const native = Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('Share')

  try {
    if (native) {
      const { Share } = await import('@capacitor/share')
      await Share.share(content)
      return 'shared'
    }
    if (typeof navigator.share === 'function') {
      await navigator.share(content)
      return 'shared'
    }
  } catch (error) {
    // 사용자가 공유 창을 그냥 닫은 경우
    if (isCancelled(error)) return 'cancelled'
    throw error
  }

  await navigator.clipboard.writeText([content.text, content.url].filter(Boolean).join('\n'))
  return 'copied'
}
