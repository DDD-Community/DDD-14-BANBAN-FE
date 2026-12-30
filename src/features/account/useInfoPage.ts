import { useState } from 'react'
import { openInAppBrowser } from '@/shared/platform/in-app-browser'

export type InfoPage = '의견 보내기' | '이용약관' | '개인정보처리방침'

const pageUrls: Record<InfoPage, string> = {
  '의견 보내기':
    'https://docs.google.com/forms/d/e/1FAIpQLScINNKBCNdM_CVV8qOlC6vn8sDykZASu5TMU5bCYtayQPe0og/viewform',
  이용약관: 'https://better-adapter-e80.notion.site/429d3c526b2a80b29a62c7b759e7ada8',
  개인정보처리방침: 'https://better-adapter-e80.notion.site/429d3c526b2a80f0a557e30aadde669b',
}

export function useInfoPage() {
  const [info, setInfo] = useState<InfoPage | null>(null)

  function openInfo(page: InfoPage) {
    void openInAppBrowser(pageUrls[page]).catch(() => setInfo(page))
  }

  return { info, openInfo, closeInfo: () => setInfo(null) }
}
