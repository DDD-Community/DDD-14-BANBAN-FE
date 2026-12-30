import { ApiError } from '@/shared/api/client'
import { nicknameError, normalizeNickname } from './nickname'
import { mockSignupDefaults } from './auth-payload'
import { isPreferences } from './model'
import type { Account, Provider } from './model'
import { isWithdrawalSurvey } from './withdrawal'

const sessionKey = 'banban.demo.provider'
const nicknameKey = (provider: Provider) => `banban.demo.nickname.${provider}`
const prefsKey = (provider: Provider) => `banban.demo.preferences.${provider}`

function current(): Account | null {
  const provider = localStorage.getItem(sessionKey)
  if (provider !== 'kakao' && provider !== 'apple') return null
  try {
    const preferences: unknown = JSON.parse(localStorage.getItem(prefsKey(provider)) ?? 'null')
    return { provider, preferences: isPreferences(preferences) ? preferences : null }
  } catch {
    return { provider, preferences: null }
  }
}

// 20번에서 로그인 후 관심 분야 선택을 끝내지 않은 기기도 첫 실행으로 처리한다.
function startSession(): Account | null {
  const account = current()
  if (!account || account.preferences) return account
  const preferences = { ...mockSignupDefaults, hour: 8, notifications: false }
  localStorage.setItem(prefsKey(account.provider), JSON.stringify(preferences))
  return { ...account, preferences, showNotificationPrompt: true }
}

export function demoNickname(value?: string) {
  const account = current()
  if (!account?.preferences) throw new Error('다시 로그인해 주세요.')
  const read = (provider: Provider) =>
    localStorage.getItem(nicknameKey(provider)) ?? (provider === 'kakao' ? '뜰각러' : '사과뜰각러')
  if (value === undefined) return read(account.provider)
  const nickname = normalizeNickname(value)
  if (nicknameError(nickname)) throw new ApiError(400, 'INVALID_INPUT')
  const other = account.provider === 'kakao' ? 'apple' : 'kakao'
  if (nickname === normalizeNickname(read(other)))
    throw new ApiError(409, 'NICKNAME_ALREADY_EXISTS')
  localStorage.setItem(nicknameKey(account.provider), nickname)
  return nickname
}

/** 테스트 빌드에서만 사용하는 기기 내 계정. 외부 인증 요청은 하지 않는다. */
export async function demoRequest(path: string, init?: RequestInit): Promise<Account | null> {
  await new Promise((resolve) => setTimeout(resolve, 150))
  const method = init?.method ?? 'GET'
  const body: unknown = typeof init?.body === 'string' ? JSON.parse(init.body) : null
  if (path === '/session' && method === 'GET') return startSession()
  if (path === '/session' && method === 'POST') {
    if (
      !body ||
      typeof body !== 'object' ||
      !('provider' in body) ||
      (body.provider !== 'kakao' && body.provider !== 'apple')
    )
      throw new Error('잘못된 로그인 방식이에요.')
    localStorage.setItem(sessionKey, body.provider)
    return startSession()
  }
  const account = current()
  if (!account) throw new Error('다시 로그인해 주세요.')
  if (path === '/preferences' && method === 'PUT' && body && typeof body === 'object') {
    const preferences = { ...mockSignupDefaults, ...account.preferences, ...body }
    if (isPreferences(preferences)) {
      localStorage.setItem(prefsKey(account.provider), JSON.stringify(preferences))
      return current()
    }
  }
  if (method === 'DELETE' && (path === '/session' || (path === '' && isWithdrawalSurvey(body)))) {
    if (path === '') {
      localStorage.removeItem(prefsKey(account.provider))
      localStorage.removeItem(nicknameKey(account.provider))
    }
    localStorage.removeItem(sessionKey)
    return null
  }
  throw new Error('요청을 처리하지 못했어요.')
}
