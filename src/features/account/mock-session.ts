export const mockSessionKey = 'banban.mock.account.provider'
export const mockAccessTokenKey = 'banban.mock.account.access-token'
export const mockRefreshTokenKey = 'banban.mock.account.refresh-token'

export function clearMockSession() {
  sessionStorage.removeItem(mockSessionKey)
  sessionStorage.removeItem(mockAccessTokenKey)
  sessionStorage.removeItem(mockRefreshTokenKey)
}
