import { http, HttpResponse } from 'msw/http'
import { nicknameError, nicknamePath, normalizeNickname } from './nickname'
import { isWithdrawalSurvey } from './withdrawal'
import { isPreferences } from './model'
import type { Account, Preferences, Provider } from './model'
import { preferencesPath, fromPreferencePayload, toPreferencePayload } from './preference-payload'
import {
  loginPath,
  registerPath,
  logoutPath,
  refreshPath,
  mockSocialCredentials,
  mockSignupDefaults,
} from './auth-payload'
import {
  mockSessionKey,
  mockAccessTokenKey,
  mockRefreshTokenKey,
  clearMockSession,
} from './mock-session'

const prefsKey = (provider: Provider) => 'banban.mock.account.preferences.' + provider
// 피그마의 금칙어 예시로 서버 거절 응답을 검증한다.
const blockedMockNicknames = new Set(['ㅅㅂ', 'ㅂㅅ'])
const nicknameKey = (provider: Provider) => 'banban.mock.account.nickname.' + provider
const nicknameFor = (provider: Provider) =>
  localStorage.getItem(nicknameKey(provider)) ?? (provider === 'kakao' ? '뜰각러' : '사과뜰각러')

function preferencesFor(provider: Provider): Preferences | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(prefsKey(provider)) ?? 'null')
    if (isPreferences(saved)) return saved
  } catch {
    /* 손상된 모의 데이터는 온보딩에서 다시 입력한다. */
  }
  return null
}

function current(): (Account & { accessToken: string; refreshToken: string }) | null {
  const provider = sessionStorage.getItem(mockSessionKey)
  if (provider !== 'kakao' && provider !== 'apple') return null
  const preferences = preferencesFor(provider)
  return {
    provider,
    accessToken: sessionStorage.getItem(mockAccessTokenKey) ?? 'mock-' + provider,
    // 이전 mock 세션에도 한 번은 로그아웃할 수 있는 토큰을 제공한다.
    refreshToken: preferences
      ? (sessionStorage.getItem(mockRefreshTokenKey) ?? 'mock-refresh-' + provider)
      : '',
    preferences,
  }
}

async function readSocialCredentials(request: Request) {
  const data: unknown = await request.json().catch(() => null)
  if (
    !data ||
    typeof data !== 'object' ||
    !('provider' in data) ||
    (data.provider !== 'KAKAO' && data.provider !== 'APPLE') ||
    !('idToken' in data) ||
    typeof data.idToken !== 'string' ||
    !data.idToken.trim()
  )
    return HttpResponse.json({ code: 'INVALID_INPUT' }, { status: 400 })
  const provider = data.provider === 'KAKAO' ? 'kakao' : 'apple'
  if (data.idToken !== mockSocialCredentials(provider).idToken) {
    return HttpResponse.json({ code: 'INVALID_SOCIAL_TOKEN' }, { status: 401 })
  }
  return { provider, data } as const
}

async function readRefreshToken(request: Request) {
  const body: unknown = await request.json().catch(() => null)
  if (
    body &&
    typeof body === 'object' &&
    'refreshToken' in body &&
    typeof body.refreshToken === 'string' &&
    body.refreshToken.trim()
  )
    return body.refreshToken
  return null
}

function tokensFor(provider: Provider, status: number) {
  const accessToken = 'mock-' + crypto.randomUUID()
  const refreshToken = crypto.randomUUID()
  sessionStorage.setItem(mockSessionKey, provider)
  sessionStorage.setItem(mockRefreshTokenKey, refreshToken)
  sessionStorage.setItem(mockAccessTokenKey, accessToken)
  return HttpResponse.json({ accessToken, refreshToken }, { status })
}
function withPreferences(
  request: Request,
  handle: (provider: Provider, prefs: Preferences) => Response,
) {
  const account = current()
  if (!account || request.headers.get('Authorization') !== 'Bearer ' + account.accessToken)
    return HttpResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 })
  if (!account.preferences) return HttpResponse.json({ error: 'USER_NOT_FOUND' }, { status: 404 })
  return handle(account.provider, account.preferences)
}
export function accountHandlers(origin: string, standaloneHome = false) {
  const base = origin + '/__mock/account'
  return [
    http.get(base + '/session', () => HttpResponse.json(current())),
    http.post(origin + loginPath, async ({ request }) => {
      const credentials = await readSocialCredentials(request)
      if (credentials instanceof Response) return credentials
      const { provider } = credentials
      if (!preferencesFor(provider)) {
        clearMockSession()
        sessionStorage.setItem(mockSessionKey, provider)
        return HttpResponse.json({ code: 'USER_NOT_REGISTERED' }, { status: 404 })
      }
      return tokensFor(provider, 200)
    }),
    http.post(origin + registerPath, async ({ request }) => {
      const credentials = await readSocialCredentials(request)
      if (credentials instanceof Response) return credentials
      const { provider, data } = credentials
      const preferences = fromPreferencePayload({
        ...toPreferencePayload(mockSignupDefaults),
        ...data,
      })
      if (!preferences) return HttpResponse.json({ code: 'INVALID_INPUT' }, { status: 400 })
      if (preferencesFor(provider)) {
        return HttpResponse.json({ code: 'ALREADY_REGISTERED' }, { status: 409 })
      }
      localStorage.setItem(prefsKey(provider), JSON.stringify(preferences))
      return tokensFor(provider, 201)
    }),
    http.get(origin + preferencesPath, ({ request }) =>
      standaloneHome && !current() && !request.headers.has('Authorization')
        ? undefined
        : withPreferences(request, (_, prefs) => HttpResponse.json(toPreferencePayload(prefs))),
    ),
    http.patch(origin + preferencesPath, async ({ request }) => {
      const patch: unknown = await request.json().catch(() => null)
      return withPreferences(request, (provider, prefs) => {
        const next =
          patch && typeof patch === 'object' && !Array.isArray(patch)
            ? fromPreferencePayload({ ...toPreferencePayload(prefs), ...patch })
            : null
        if (!next) return HttpResponse.json({ error: 'INVALID_INPUT' }, { status: 400 })
        localStorage.setItem(prefsKey(provider), JSON.stringify(next))
        return HttpResponse.json(toPreferencePayload(next))
      })
    }),
    http.get(origin + '/api/v1' + nicknamePath, ({ request }) =>
      withPreferences(request, (provider) =>
        HttpResponse.json({ nickname: nicknameFor(provider) }),
      ),
    ),
    http.patch(origin + '/api/v1' + nicknamePath, async ({ request }) => {
      const body: unknown = await request.json().catch(() => null)
      return withPreferences(request, (provider) => {
        const nickname =
          body &&
          typeof body === 'object' &&
          'nickname' in body &&
          typeof body.nickname === 'string'
            ? normalizeNickname(body.nickname)
            : ''
        if (nicknameError(nickname) || blockedMockNicknames.has(nickname.replaceAll(' ', '')))
          return HttpResponse.json({ code: 'INVALID_INPUT' }, { status: 400 })
        const otherProvider = provider === 'kakao' ? 'apple' : 'kakao'
        if (nickname === nicknameFor(otherProvider))
          return HttpResponse.json({ code: 'DUPLICATE_NICKNAME' }, { status: 409 })
        localStorage.setItem(nicknameKey(provider), nickname)
        return HttpResponse.json({ nickname })
      })
    }),
    http.post(origin + refreshPath, async ({ request }) => {
      const refreshToken = await readRefreshToken(request)
      if (!refreshToken) return HttpResponse.json({ code: 'INVALID_INPUT' }, { status: 400 })
      const account = current()
      if (!account || refreshToken !== account.refreshToken) {
        return HttpResponse.json({ code: 'INVALID_REFRESH_TOKEN' }, { status: 401 })
      }
      return tokensFor(account.provider, 200)
    }),
    http.post(origin + logoutPath, async ({ request }) => {
      const refreshToken = await readRefreshToken(request)
      if (!refreshToken) return HttpResponse.json({ code: 'INVALID_INPUT' }, { status: 400 })
      if (refreshToken === current()?.refreshToken) clearMockSession()
      return new HttpResponse(null, { status: 204 })
    }),
    http.delete(base, async ({ request }) => {
      const account = current()
      if (!account) return HttpResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 })
      const survey: unknown = await request.json().catch(() => null)
      if (!isWithdrawalSurvey(survey))
        return HttpResponse.json({ error: 'INVALID_SURVEY' }, { status: 400 })
      localStorage.removeItem(prefsKey(account.provider))
      localStorage.removeItem(nicknameKey(account.provider))
      clearMockSession()
      return HttpResponse.json(null)
    }),
  ]
}
