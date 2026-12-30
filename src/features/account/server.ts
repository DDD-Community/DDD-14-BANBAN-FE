import type { PushDevice } from '@/shared/platform/push'
import { sessionDevice, mockAccountMode } from './session-device'
import { ApiError } from '@/shared/api/client'
import apiConfig from '@/shared/api/config.json'
import { fromPreferencePayload, toPreferencePayload } from './preference-payload'
import { supportsNativeAccount } from '@/shared/platform/native-account'
import {
  topics,
  purposes,
  type Account,
  type OnboardingPreferences,
  type Preferences,
  type Provider,
} from './model'

type Tokens = { accessToken: string; refreshToken: string }
type Choices = Pick<Preferences, 'topic' | 'purpose'>
type StoredSession = Tokens & { provider: Provider; choices?: Choices; deviceToken?: string }
const providerCodes = { kakao: 'KAKAO', apple: 'APPLE' } as const
let tokens: StoredSession | null = null
let pendingRegistration: { idToken: string; provider: Provider } | null = null
let restoring: Promise<Account | null> | undefined
let refreshInFlight: Promise<void> | undefined
let sessionVersion = 0
let signingOut = false

async function request<T>(
  path: string,
  method = 'GET',
  body?: unknown,
  accessToken?: string,
  signal?: AbortSignal | null,
): Promise<T> {
  const base = mockAccountMode()
    ? ''
    : import.meta.env.VITE_API_BASE_URL?.trim() || apiConfig.defaultApiBaseUrl
  const response = await fetch(`${base.replace(/\/$/, '')}/api/v1${path}`, {
    method,
    signal,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!response.ok) {
    const error = (await response.json().catch(() => null)) as {
      code?: unknown
      error?: unknown
    } | null
    const code = error?.code ?? error?.error
    throw new ApiError(response.status, typeof code === 'string' ? code : undefined)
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
// 토큰 재발급과 기기 등록이 겹칠 수 있어 직전 Keychain 쓰기가 끝난 뒤 변경분만 합친다.
let sessionWrites = Promise.resolve()
function persist(change: (current: StoredSession | null) => StoredSession | null) {
  const version = sessionVersion
  const task = sessionWrites.then(async () => {
    if (version !== sessionVersion) return
    const next = change(tokens)
    const device = await sessionDevice()
    if (next) await device.writeSession({ value: JSON.stringify(next) })
    else await device.clearSession()
    tokens = next
  })
  sessionWrites = task.catch(() => undefined)
  return task
}
function store(value: unknown, provider: Provider) {
  return persist(() => ({ ...parseTokens(value), provider }))
}
async function clear() {
  await persist(() => null)
  pendingRegistration = null
}
function fromServer(value: unknown): Preferences {
  const preferences = fromPreferencePayload(value)
  if (!preferences) throw new Error('서버의 계정 설정을 확인하지 못했어요.')
  return { ...tokens?.choices, ...preferences }
}
function refresh(expired: StoredSession, version: number): Promise<void> {
  if (!tokens || signingOut || version !== sessionVersion) {
    return Promise.reject(new Error('다시 로그인해 주세요.'))
  }
  if (refreshInFlight) return refreshInFlight
  // A late 401 for an already replaced token can use the current token directly.
  if (tokens.accessToken !== expired.accessToken) return Promise.resolve()

  refreshInFlight = (async () => {
    try {
      const response = await request('/auth/refresh', 'POST', {
        refreshToken: expired.refreshToken,
      })
      if (version === sessionVersion)
        await persist((current) => current && { ...current, ...parseTokens(response) })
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

async function authorized<T>(
  path: string,
  method = 'GET',
  body?: unknown,
  signal?: AbortSignal | null,
): Promise<T> {
  const original = tokens
  const version = sessionVersion
  if (!original || signingOut) throw new Error('다시 로그인해 주세요.')
  try {
    return await request<T>(path, method, body, original.accessToken, signal)
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error
    await refresh(original, version)
    if (!tokens || signingOut || version !== sessionVersion)
      throw new Error('다시 로그인해 주세요.')
    const renewed = tokens
    try {
      return await request<T>(path, method, body, renewed.accessToken, signal)
    } catch (retryError) {
      if (
        retryError instanceof ApiError &&
        retryError.status === 401 &&
        tokens?.accessToken === renewed.accessToken &&
        version === sessionVersion
      )
        await clear()
      throw retryError
    }
  }
}
function sessionProvider(): Provider {
  if (!tokens) throw new Error('다시 로그인해 주세요.')
  return tokens.provider
}
async function account(): Promise<Account> {
  const preferences = await authorized<unknown>('/users/me/preferences')
  return { provider: sessionProvider(), preferences: fromServer(preferences) }
}
/** 다른 기능도 동일한 네이티브 세션과 토큰 갱신을 사용한다. */
export async function requestWithSession<T>(
  path: string,
  method?: string,
  body?: unknown,
  signal?: AbortSignal | null,
): Promise<T> {
  if (!tokens) await restoreAccount()
  return authorized<T>(path, method, body, signal)
}
export async function restoreAccount(): Promise<Account | null> {
  if (!mockAccountMode() && !(await supportsNativeAccount())) return null
  if (pendingRegistration) return { provider: pendingRegistration.provider, preferences: null }
  if (signingOut) return null
  if (!restoring)
    restoring = (async () => {
      if (!tokens) {
        const value = (await (await sessionDevice()).readSession())?.value
        if (!value) return null
        try {
          const saved: unknown = JSON.parse(value)
          const provider =
            saved && typeof saved === 'object' && 'provider' in saved && saved.provider === 'apple'
              ? 'apple'
              : 'kakao'
          const choices =
            saved && typeof saved === 'object' && 'choices' in saved
              ? (saved.choices as Choices)
              : undefined
          tokens = {
            ...parseTokens(saved),
            provider,
            deviceToken:
              saved &&
              typeof saved === 'object' &&
              'deviceToken' in saved &&
              typeof saved.deviceToken === 'string'
                ? saved.deviceToken
                : undefined,
            choices:
              choices &&
              (!choices.topic || Object.hasOwn(topics, choices.topic)) &&
              (!choices.purpose || Object.hasOwn(purposes, choices.purpose))
                ? choices
                : undefined,
          }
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
  const native = await sessionDevice()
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
    if (error instanceof ApiError && error.status === 404 && error.code === 'USER_NOT_REGISTERED') {
      pendingRegistration = { idToken, provider }
      return { provider, preferences: null }
    }
    throw error
  }
  return account()
}
// 운영 API는 알림 설정만 받는다. 관심 분야·유형은 현재 기기의 로그인 세션과 함께 보관한다.
export async function serverPreferences(changes?: Partial<Preferences>, signal?: AbortSignal) {
  const { topic, purpose, ...settings } = changes ?? {}
  const body = toPreferencePayload(mockAccountMode() ? (changes ?? {}) : settings)
  const value = Object.keys(body).length
    ? await requestWithSession('/users/me/preferences', 'PATCH', body, signal)
    : await requestWithSession('/users/me/preferences', 'GET', undefined, signal)
  const preferences = fromServer(value)
  if (!mockAccountMode() && tokens && (topic || purpose)) {
    const choices = { ...tokens.choices, ...(topic && { topic }), ...(purpose && { purpose }) }
    await persist((current) => current && { ...current, choices })
    return { ...preferences, ...choices }
  }
  return preferences
}

export async function updateServerPreferences(
  preferences: OnboardingPreferences,
): Promise<Account> {
  if (pendingRegistration) {
    const { idToken, provider } = pendingRegistration
    await store(
      await request('/auth/register', 'POST', {
        provider: providerCodes[provider],
        idToken,
        ...(mockAccountMode()
          ? toPreferencePayload(preferences)
          : { pushEnabled: preferences.notifications }),
      }),
      provider,
    )
    pendingRegistration = null
    if (mockAccountMode() || (!preferences.topic && preferences.hour === 8)) return account()
  }
  const saved = await serverPreferences(preferences)
  return { provider: sessionProvider(), preferences: saved }
}
// FCM 갱신 이벤트와 로그아웃이 겹쳐도 이전 등록이 삭제 뒤에 끝나지 않게 순서대로 처리한다.
let deviceSync = Promise.resolve()
let disconnecting = false
export function syncPushDevice(device: PushDevice | null) {
  const version = sessionVersion
  if (disconnecting && device) return Promise.resolve()
  const task = deviceSync.then(async () => {
    if (!tokens || version !== sessionVersion || signingOut || mockAccountMode()) return
    const previous = tokens.deviceToken
    if (device?.token === previous) return
    if (previous) {
      await authorized(
        '/users/me/device-tokens?' + new URLSearchParams({ token: previous }).toString(),
        'DELETE',
      )
      if (version !== sessionVersion) return
      await persist((current) => current && { ...current, deviceToken: undefined })
    }
    if (!device || !tokens || version !== sessionVersion) return
    await authorized('/users/me/device-tokens', 'PUT', device)
    if (tokens && version === sessionVersion)
      await persist((current) => current && { ...current, deviceToken: device.token })
  })
  deviceSync = task.catch(() => undefined)
  return task
}

export async function logoutServer(): Promise<null> {
  disconnecting = true
  try {
    await syncPushDevice(null)
  } finally {
    disconnecting = false
  }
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
