import { fromPreferencePayload, toPreferencePayload } from './preference-payload'
import type { Account, OnboardingPreferences, Preferences, Provider, Session } from './model'
import type { WithdrawalSurvey } from './withdrawal'
import {
  loginSocial,
  logoutServer,
  requestWithSession,
  restoreAccount,
  updateServerPreferences,
} from './server'
import { mockAccountMode } from './session-device'
import { nicknamePath, parseNickname } from './nickname'

const demo = () => import.meta.env.VITE_ACCOUNT_DEMO === 'true'
async function demoRequest(path: string, init?: RequestInit) {
  return (await import('./demo')).demoRequest(path, init)
}
export const getSession = (): Promise<Session> =>
  demo() ? demoRequest('/session') : restoreAccount()
export const signIn = (provider: Provider) =>
  demo()
    ? demoRequest('/session', { method: 'POST', body: JSON.stringify({ provider }) })
    : loginSocial(provider)
export const completeOnboarding = (preferences: OnboardingPreferences) =>
  demo()
    ? demoRequest('/preferences', { method: 'PUT', body: JSON.stringify(preferences) })
    : updateServerPreferences(preferences)
export async function readPreferences(signal?: AbortSignal) {
  const prefs = demo()
    ? (await getSession())?.preferences
    : fromPreferencePayload(
        await requestWithSession('/users/me/preferences', 'GET', undefined, signal),
      )
  if (!prefs) throw new Error('설정 응답을 확인하지 못했어요.')
  return prefs
}
export async function patchPreferences(changes: Partial<Preferences>) {
  if (demo()) {
    const preferences = { ...(await readPreferences()), ...changes }
    await completeOnboarding(preferences)
    return preferences
  }
  const saved = fromPreferencePayload(
    await requestWithSession('/users/me/preferences', 'PATCH', toPreferencePayload(changes)),
  )
  if (!saved) throw new Error('설정 응답을 확인하지 못했어요.')
  return saved
}
export async function readNickname(signal?: AbortSignal) {
  if (demo()) return (await import('./demo')).demoNickname()
  return parseNickname(await requestWithSession(nicknamePath, 'GET', undefined, signal))
}
export async function patchNickname(nickname: string) {
  if (demo()) return (await import('./demo')).demoNickname(nickname)
  return parseNickname(await requestWithSession(nicknamePath, 'PATCH', { nickname }))
}
export const signOut = () =>
  demo() ? demoRequest('/session', { method: 'DELETE' }) : logoutServer()
export async function withdrawAccount(survey: WithdrawalSurvey): Promise<Account | null> {
  const init = {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(survey),
  }
  if (demo()) return demoRequest('', init)
  if (!mockAccountMode()) throw new Error('계정 탈퇴는 아직 서버에서 지원하지 않아요.')
  const response = await fetch('/__mock/account', init)
  if (!response.ok) throw new Error('탈퇴 요청에 실패했어요.')
  return logoutServer()
}
