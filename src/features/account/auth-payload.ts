import type { Provider } from './model'

export const loginPath = '/api/v1/auth/login'
export const registerPath = '/api/v1/auth/register'
export const logoutPath = '/api/v1/auth/logout'
export const refreshPath = '/api/v1/auth/refresh'

const providers = { kakao: 'KAKAO', apple: 'APPLE' } as const

export function mockSocialCredentials(provider: Provider) {
  return { provider: providers[provider], idToken: 'mock-id-token-' + provider }
}
