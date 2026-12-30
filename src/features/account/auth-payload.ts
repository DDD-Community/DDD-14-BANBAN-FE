import type { Preferences, Provider } from './model'

export const loginPath = '/api/v1/auth/login'
export const registerPath = '/api/v1/auth/register'
export const logoutPath = '/api/v1/auth/logout'
export const refreshPath = '/api/v1/auth/refresh'

const providers = { kakao: 'KAKAO', apple: 'APPLE' } as const

export function mockSocialCredentials(provider: Provider) {
  return { provider: providers[provider], idToken: 'mock-id-token-' + provider }
}

// 서버 기본값이 확정되기 전까지 MSW와 기기 내 테스트 계정에서만 사용한다.
export const mockSignupDefaults = {
  topic: 'development',
  purpose: 'tool',
} satisfies Pick<Preferences, 'topic' | 'purpose'>
