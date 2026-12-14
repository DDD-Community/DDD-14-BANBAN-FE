import apiConfig from './config.json'
import { clearTokens, getAccessToken, getTokens, setTokens } from './tokens'

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code?: string,
  ) {
    super(code ?? `HTTP ${status}`)
    this.name = 'ApiError'
  }
}

function send(path: string, init: RequestInit = {}, token?: string) {
  const baseUrl = import.meta.env.DEV
    ? ''
    : (import.meta.env.VITE_API_BASE_URL?.trim() || apiConfig.defaultApiBaseUrl).replace(/\/+$/, '')
  const headers = new Headers(init.headers)
  if (init.body) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)
  return fetch(`${baseUrl}/api/v1${path}`, { ...init, headers })
}

type Session = NonNullable<ReturnType<typeof getTokens>>
const refreshedSession = new WeakMap<Session, Session>()
let refresh: { session: Session; result: Promise<boolean> } | undefined

function refreshSession(session: Session) {
  if (refresh?.session === session) return refresh.result

  const result = (async () => {
    try {
      const response = await send('/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({ refreshToken: session.refreshToken }),
      })
      if (!response.ok) throw new ApiError(response.status)
      const next = (await response.json()) as Partial<Session>
      if (
        typeof next.accessToken !== 'string' ||
        !next.accessToken ||
        typeof next.refreshToken !== 'string' ||
        !next.refreshToken
      )
        throw new Error('Invalid token response')
      if (getTokens() !== session) return false
      setTokens({ accessToken: next.accessToken, refreshToken: next.refreshToken })
      const current = getTokens()
      if (current) refreshedSession.set(session, current)
      return true
    } catch (error) {
      if (getTokens() === session) clearTokens()
      if (error instanceof ApiError && error.status === 429) throw error
      return false
    } finally {
      if (refresh?.session === session) refresh = undefined
    }
  })()

  refresh = { session, result }
  return result
}

export async function apiRequest<T = void>(path: string, init?: RequestInit): Promise<T> {
  const session = getTokens()
  let response = await send(path, init, session?.accessToken)
  if (response.status === 401 && session) {
    const current = getTokens()
    // 먼저 완료된 재발급이 있으면 그 토큰으로 한 번만 다시 보낸다.
    const mayRetry =
      current === session
        ? await refreshSession(session)
        : current !== undefined && current === refreshedSession.get(session)
    const retrySession = getTokens()
    if (mayRetry && retrySession && retrySession === refreshedSession.get(session)) {
      response = await send(path, init, getAccessToken())
      if (response.status === 401 && getTokens() === retrySession) clearTokens()
    }
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      code?: unknown
      error?: unknown
    } | null
    const code = body?.code ?? body?.error
    throw new ApiError(response.status, typeof code === 'string' ? code : undefined)
  }

  return response.status === 204 ? (undefined as T) : ((await response.json()) as T)
}
