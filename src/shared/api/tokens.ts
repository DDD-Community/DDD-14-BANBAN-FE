interface Tokens {
  accessToken: string
  refreshToken: string
}

// 로그인 화면이 연결되면 세션이 시작되고 끝나는 지점에서 사용한다.
let tokens: Tokens | undefined

export function getAccessToken() {
  return tokens?.accessToken
}

export function getTokens(): Readonly<Tokens> | undefined {
  return tokens
}

export function setTokens(next: Tokens) {
  tokens = { ...next }
}

export function clearTokens() {
  tokens = undefined
}
