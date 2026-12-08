import { http, HttpResponse } from 'msw/http'
import { isWithdrawalSurvey } from './withdrawal'
import { isPreferences } from './model'
import type { Account, Preferences, Provider } from './model'
const sessionKey = 'banban.mock.account.provider'
const prefsKey = (provider: Provider) => 'banban.mock.account.preferences.' + provider
function current(): Account | null {
  const provider = sessionStorage.getItem(sessionKey)
  if (provider !== 'kakao' && provider !== 'apple') return null
  let preferences: Preferences | null = null
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(prefsKey(provider)) ?? 'null')
    if (isPreferences(saved)) preferences = saved
  } catch {
    /* 손상된 모의 데이터는 온보딩에서 다시 입력한다. */
  }
  return { provider, preferences }
}
export function accountHandlers(origin: string) {
  const base = origin + '/__mock/account'
  return [
    http.get(base + '/session', () => HttpResponse.json(current())),
    http.post(base + '/session', async ({ request }) => {
      const data: unknown = await request.json()
      if (
        !data ||
        typeof data !== 'object' ||
        !('provider' in data) ||
        (data.provider !== 'kakao' && data.provider !== 'apple')
      ) {
        return HttpResponse.json({ error: 'INVALID_PROVIDER' }, { status: 400 })
      }
      sessionStorage.setItem(sessionKey, data.provider)
      return HttpResponse.json(current())
    }),
    http.put(base + '/preferences', async ({ request }) => {
      const account = current()
      if (!account) return HttpResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 })
      const prefs: unknown = await request.json()
      if (!isPreferences(prefs))
        return HttpResponse.json({ error: 'INVALID_PREFERENCES' }, { status: 400 })
      localStorage.setItem(prefsKey(account.provider), JSON.stringify(prefs))
      return HttpResponse.json({ ...account, preferences: prefs })
    }),
    http.delete(base + '/session', () => {
      sessionStorage.removeItem(sessionKey)
      return HttpResponse.json(null)
    }),
    http.delete(base, async ({ request }) => {
      const account = current()
      if (!account) return HttpResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 })
      const survey: unknown = await request.json().catch(() => null)
      if (!isWithdrawalSurvey(survey))
        return HttpResponse.json({ error: 'INVALID_SURVEY' }, { status: 400 })
      localStorage.removeItem(prefsKey(account.provider))
      sessionStorage.removeItem(sessionKey)
      return HttpResponse.json(null)
    }),
  ]
}
