import type { Account, Preferences, Provider, Session } from './model'
import type { WithdrawalSurvey } from './withdrawal'
const base = '/__mock/account'
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (import.meta.env.VITE_ACCOUNT_DEMO === 'true') {
    const { demoRequest } = await import('./demo')
    return (await demoRequest(path, init)) as T
  }
  if (!(import.meta.env.DEV && import.meta.env.MODE === 'mock')) {
    throw new Error('계정 서비스 연결을 준비하고 있어요.')
  }
  const response = await fetch(base + path, init)
  if (!response.ok) throw new Error('요청을 처리하지 못했어요. 다시 시도해 주세요.')
  return response.json() as Promise<T>
}
export const getSession = () => request<Session>('/session')
export const signIn = (provider: Provider) =>
  request<Account>('/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider }),
  })
export const savePreferences = (preferences: Preferences) =>
  request<Account>('/preferences', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(preferences),
  })
export const signOut = () => request<null>('/session', { method: 'DELETE' })
export const withdrawAccount = (survey: WithdrawalSurvey) =>
  request<null>('', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(survey),
  })
