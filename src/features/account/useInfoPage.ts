import { useState } from 'react'
import { openInAppBrowser } from '@/shared/platform/in-app-browser'

const privacyUrl = 'https://better-adapter-e80.notion.site/429d3c526b2a80f0a557e30aadde669b'
export type InfoPage = '의견 보내기' | '이용약관' | '개인정보처리방침'

export function useInfoPage() {
  const [info, setInfo] = useState<InfoPage | null>(null)

  function openInfo(page: InfoPage) {
    if (page === '개인정보처리방침') {
      void openInAppBrowser(privacyUrl).catch(() => setInfo(page))
      return
    }
    setInfo(page)
  }

  return { info, openInfo, closeInfo: () => setInfo(null) }
}
