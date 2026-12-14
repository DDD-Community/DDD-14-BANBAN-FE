import { nativeAccount } from '@/shared/platform/native-account'

export const mockAccountMode = () => import.meta.env.DEV && import.meta.env.MODE === 'mock'

export const mockClientSessionKey = 'banban.mock.account.client-session'

export async function sessionDevice() {
  if (!mockAccountMode()) return nativeAccount()
  const { mockSocialCredentials } = await import('./auth-payload')
  const { clearMockSession } = await import('./mock-session')
  return {
    login: () => Promise.resolve(mockSocialCredentials('kakao')),
    loginWithApple: () => Promise.resolve(mockSocialCredentials('apple')),
    readSession: () =>
      Promise.resolve({ value: sessionStorage.getItem(mockClientSessionKey) ?? undefined }),
    writeSession: ({ value }: { value: string }) => {
      return Promise.resolve(sessionStorage.setItem(mockClientSessionKey, value))
    },
    clearSession: () => {
      sessionStorage.removeItem(mockClientSessionKey)
      return Promise.resolve(clearMockSession())
    },
  }
}
