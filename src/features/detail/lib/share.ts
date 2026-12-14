/**
 * 공유할 때 같이 보내는 링크.
 * TODO(공유 링크): 아직 앱스토어·웹 주소가 없어 자리만 잡아 둔 값이다. 출시되면 이 값만 실제 주소로 바꾼다.
 */
export const SHARE_LINK = 'https://apps.apple.com/kr/app/id0000000000'

/**
 * 공유 버튼 노출 여부. 기획에 공유 기능이 없어(12/15 지혜님 확인) 버튼만 숨겨 두었다.
 * 기능이 다시 들어오면 true로 바꾼다.
 */
export const SHARE_ENABLED = false

export type ShareResult = 'shared' | 'copied' | 'cancelled'

interface ShareContent {
  title: string
  description: string
}

/**
 * iOS 기본 공유 시트(Web Share API)를 연다. 앱 웹뷰(WKWebView)와 사파리에서 동작한다.
 * 공유 시트가 없는 환경(데스크톱 일부, 안드로이드 웹뷰)에서는 문구와 링크를 클립보드에 복사한다.
 */
export async function shareIdea({ title, description }: ShareContent): Promise<ShareResult> {
  const text = description && description !== title ? `${title}\n${description}` : title

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url: SHARE_LINK })
      return 'shared'
    } catch (error) {
      // 사용자가 공유 시트를 닫은 경우
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
      throw error
    }
  }

  await navigator.clipboard.writeText(`${text}\n${SHARE_LINK}`)
  return 'copied'
}
