import { nativeAccount, supportsNativeAccount } from '@/shared/platform/native-account'
import { isPreferences, type Account, type Preferences, type Provider } from './model'

const topicCodes = {
  development: 'DEV_AI',
  game: 'GAME',
  shopping: 'SHOPPING_FASHION',
  sports: 'SPORTS',
  entertainment: 'ENTERTAINMENT',
  food: 'FOOD',
} as const
const purposeCodes = {
  trend: 'MEME_TREND',
  tool: 'PRACTICAL_TOOL',
  business: 'MONETIZATION',
} as const
type Tokens = { accessToken: string; refreshToken: string }
type StoredSession = Tokens & { provider: Provider }
const providerCodes = { kakao: 'KAKAO', apple: 'APPLE' } as const
let tokens: StoredSession | null = null
let pendingRegistration: { idToken: string; provider: Provider } | null = null
let restoring: Promise<Account | null> | undefined
let refreshInFlight: Promise<void> | undefined
let sessionVersion = 0
let signingOut = false

class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(
      status === 401
        ? '로그인이 만료되었어요. 다시 로그인해 주세요.'
        : '요청을 처리하지 못했어요. 다시 시도해 주세요.',
    )
  }
}

async function request<T>(
  path: string,
  method = 'GET',
  body?: unknown,
  accessToken?: string,
): Promise<T> {
  const base = import.meta.env.VITE_API_BASE_URL as string | undefined
  if (!base) throw new Error('API 서버 주소를 설정해 주세요.')
  const response = await fetch(`${base.replace(/\/$/, '')}/api/v1${path}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!response.ok) {
    const text = await response.text()
    throw new ApiError(response.status, text)
  }
  return response.status === 204 ? (undefined as T) : (response.json() as Promise<T>)
}

function parseTokens(value: unknown): Tokens {
  if (
    !value ||
    typeof value !== 'object' ||
    !('accessToken' in value) ||
    typeof value.accessToken !== 'string' ||
    !value.accessToken ||
    !('refreshToken' in value) ||
    typeof value.refreshToken !== 'string' ||
    !value.refreshToken
  ) {
    throw new Error('서버 로그인 응답을 확인하지 못했어요.')
  }
  return { accessToken: value.accessToken, refreshToken: value.refreshToken }
}
async function store(value: unknown, provider: Provider) {
  const next = { ...parseTokens(value), provider }
  await (await nativeAccount()).writeSession({ value: JSON.stringify(next) })
  tokens = next
}
async function clear() {
  await (await nativeAccount()).clearSession()
  tokens = null
  pendingRegistration = null
}
function toServer(preferences: Preferences) {
  return {
    interestCategory: topicCodes[preferences.topic],
    ideaType: purposeCodes[preferences.purpose],
    notificationTime: `${String(preferences.hour).padStart(2, '0')}:00`,
    pushEnabled: preferences.notifications,
  }
}
function fromServer(value: {
  interestCategory: string
  ideaType: string
  notificationTime: string
  pushEnabled: boolean
}): Preferences {
  const preferences = {
    topic: Object.keys(topicCodes).find(
      (key) => topicCodes[key as keyof typeof topicCodes] === value.interestCategory,
    ),
    purpose: Object.keys(purposeCodes).find(
      (key) => purposeCodes[key as keyof typeof purposeCodes] === value.ideaType,
    ),
    hour: /^([01]\d|2[0-3]):00$/.test(value.notificationTime)
      ? Number(value.notificationTime.slice(0, 2))
      : NaN,
    notifications: value.pushEnabled,
  }
  if (!isPreferences(preferences)) throw new Error('서버의 계정 설정을 확인하지 못했어요.')
  return preferences
}
function refresh(expired: StoredSession, version: number): Promise<void> {
  if (!tokens || signingOut || version !== sessionVersion) {
    return Promise.reject(new Error('다시 로그인해 주세요.'))
  }
  if (refreshInFlight) return refreshInFlight
  // A late 401 for an already replaced token can use the current token directly.
  if (tokens !== expired) return Promise.resolve()

  refreshInFlight = (async () => {
    try {
      const response = await request('/auth/refresh', 'POST', {
        refreshToken: expired.refreshToken,
      })
      if (version === sessionVersion) await store(response, expired.provider)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401 && version === sessionVersion) {
        await clear()
      }
      throw error
    }
  })().finally(() => {
    refreshInFlight = undefined
  })
  return refreshInFlight
}

async function authorized<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const original = tokens
  const version = sessionVersion
  if (!original || signingOut) throw new Error('다시 로그인해 주세요.')
  try {
    return await request<T>(path, method, body, original.accessToken)
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error
    await refresh(original, version)
    if (!tokens || signingOut || version !== sessionVersion)
      throw new Error('다시 로그인해 주세요.')
    return request<T>(path, method, body, tokens.accessToken)
  }
}
function sessionProvider(): Provider {
  if (!tokens) throw new Error('다시 로그인해 주세요.')
  return tokens.provider
}
async function account(): Promise<Account> {
  const preferences = await authorized<Parameters<typeof fromServer>[0]>('/users/me/preferences')
  return { provider: sessionProvider(), preferences: fromServer(preferences) }
}
/** 다른 기능도 동일한 네이티브 세션과 토큰 갱신을 사용한다. */
export async function requestWithSession<T>(
  path: string,
  method?: 'GET' | 'POST' | 'DELETE',
  body?: unknown,
): Promise<T> {
  if (!tokens) await restoreAccount()
  return authorized<T>(path, method, body)
}
export async function restoreAccount(): Promise<Account | null> {
  if (!(await supportsNativeAccount())) return null
  if (pendingRegistration) return { provider: pendingRegistration.provider, preferences: null }
  if (signingOut) return null
  if (!restoring)
    restoring = (async () => {
      if (!tokens) {
        const { value } = await (await nativeAccount()).readSession()
        if (!value) return null
        try {
          const saved: unknown = JSON.parse(value)
          const provider =
            saved && typeof saved === 'object' && 'provider' in saved && saved.provider === 'apple'
              ? 'apple'
              : 'kakao'
          tokens = { ...parseTokens(saved), provider }
        } catch {
          await clear()
          return null
        }
      }
      try {
        return await account()
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null
        throw error
      }
    })().finally(() => {
      restoring = undefined
    })
  return restoring
}
export async function loginSocial(provider: Provider): Promise<Account> {
  pendingRegistration = null
  const native = await nativeAccount()
  const { idToken } = await (provider === 'apple' ? native.loginWithApple() : native.login())
  try {
    const response = await request('/auth/login', 'POST', {
      provider: providerCodes[provider],
      idToken,
    })
    sessionVersion += 1
    await refreshInFlight?.catch(() => {})
    await store(response, provider)
  } catch (error) {
    if (
      error instanceof ApiError &&
      error.status === 404 &&
      error.code.includes('USER_NOT_REGISTERED')
    ) {
      pendingRegistration = { idToken, provider }
      return { provider, preferences: null }
    }
    throw error
  }
  return account()
}
export async function updateServerPreferences(preferences: Preferences): Promise<Account> {
  if (pendingRegistration) {
    const { idToken, provider } = pendingRegistration
    await store(
      await request('/auth/register', 'POST', {
        provider: providerCodes[provider],
        idToken,
        ...toServer(preferences),
      }),
      provider,
    )
    pendingRegistration = null
    return { provider, preferences }
  }
  const value = await authorized<Parameters<typeof fromServer>[0]>(
    '/users/me/preferences',
    'PATCH',
    toServer(preferences),
  )
  return { provider: sessionProvider(), preferences: fromServer(value) }
}
export async function logoutServer(): Promise<null> {
  signingOut = true
  try {
    await refreshInFlight?.catch(() => {})
    if (tokens) await request('/auth/logout', 'POST', { refreshToken: tokens.refreshToken })
    await clear()
    sessionVersion += 1
    return null
  } finally {
    signingOut = false
  }
}
