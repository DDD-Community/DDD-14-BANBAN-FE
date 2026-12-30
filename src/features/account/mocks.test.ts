import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest'
import { setupServer } from 'msw/node'
import { accountHandlers } from './mocks'

const origin = 'http://banban.test'
const url = origin + '/api/v1/users/me/preferences'
const server = setupServer(...accountHandlers(origin))
const wire = {
  interestCategory: 'DEV_AI',
  ideaType: 'MEME_TREND',
  notificationTime: '00:00',
  pushEnabled: false,
}
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())
beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

it('인증 API는 미가입, 가입, 기존 회원 로그인과 중복 가입을 구분한다', async () => {
  const credentials = { provider: 'APPLE', idToken: 'mock-id-token-apple' }
  const post = (path: string, body: object) =>
    fetch(origin + '/api/v1/auth/' + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  expect((await fetch(url)).status).toBe(401)
  expect((await post('login', { provider: 'APPLE' })).status).toBe(400)
  expect((await post('login', { ...credentials, idToken: 'wrong' })).status).toBe(401)
  const unregistered = await post('login', credentials)
  expect(unregistered.status).toBe(404)
  expect(await unregistered.json()).toEqual({ code: 'USER_NOT_REGISTERED' })
  expect((await post('register', { ...credentials, ...wire, pushEnabled: null })).status).toBe(400)
  const registered = await post('register', { ...credentials, ...wire })
  expect(registered.status).toBe(201)
  const { refreshToken: previousToken } = (await registered.json()) as { refreshToken: string }
  expect(previousToken).toBeTruthy()
  const login = await post('login', credentials)
  expect(login.status).toBe(200)
  const tokens = (await login.json()) as { accessToken: string; refreshToken: string }
  expect(tokens.accessToken).toBeTruthy()
  expect(tokens.refreshToken).toBeTruthy()
  expect(tokens.refreshToken).not.toBe(previousToken)
  expect((await post('register', { ...credentials, ...wire, pushEnabled: true })).status).toBe(409)
  const headers = { Authorization: 'Bearer ' + tokens.accessToken }
  expect(await (await fetch(url, { headers })).json()).toEqual(wire)
  localStorage.removeItem('banban.mock.account.preferences.apple')
  expect((await fetch(url, { headers })).status).toBe(404)
  localStorage.setItem(
    'banban.mock.account.preferences.apple',
    JSON.stringify({
      topic: 'development',
      purpose: 'trend',
      hour: 0,
      notifications: false,
    }),
  )
  expect((await post('logout', {})).status).toBe(400)
  expect((await post('logout', { refreshToken: previousToken })).status).toBe(204)
  expect((await fetch(url, { headers })).status).toBe(200)
  const logout = await post('logout', { refreshToken: tokens.refreshToken })
  expect(logout.status).toBe(204)
  expect(await logout.text()).toBe('')
  expect(await (await fetch(origin + '/__mock/account/session')).json()).toBeNull()
  expect((await fetch(url, { headers })).status).toBe(401)
})

it.each([
  { input: {}, interestCategory: 'DEV_AI', ideaType: 'PRACTICAL_TOOL' },
  { input: { interestCategory: 'FOOD' }, interestCategory: 'FOOD', ideaType: 'PRACTICAL_TOOL' },
  { input: { ideaType: 'MONETIZATION' }, interestCategory: 'DEV_AI', ideaType: 'MONETIZATION' },
])(
  '가입에서 생략한 선택값에 모의 기본값을 저장한다 ($input)',
  async ({ input, interestCategory, ideaType }) => {
    const register = (settings: object) =>
      fetch(origin + '/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: 'APPLE', idToken: 'mock-id-token-apple', ...settings }),
      })
    expect((await register({ pushEnabled: false })).status).toBe(400)
    expect((await register({ notificationTime: '08:00' })).status).toBe(400)
    expect(
      (await register({ notificationTime: '08:00', pushEnabled: false, interestCategory: 'NEW' }))
        .status,
    ).toBe(400)
    const response = await register({ ...input, notificationTime: '08:00', pushEnabled: false })
    expect(response.status).toBe(201)
    const { accessToken } = (await response.json()) as { accessToken: string }
    const settings = await fetch(url, { headers: { Authorization: 'Bearer ' + accessToken } })
    expect(await settings.json()).toEqual({
      interestCategory,
      ideaType,
      notificationTime: '08:00',
      pushEnabled: false,
    })
  },
)

it('기존 모의 계정 값을 읽고 잘못된 부분 수정은 기존 값을 보존한다', async () => {
  sessionStorage.setItem('banban.mock.account.provider', 'kakao')
  localStorage.setItem(
    'banban.mock.account.preferences.kakao',
    JSON.stringify({
      topic: 'development',
      purpose: 'trend',
      hour: 0,
      notifications: false,
    }),
  )
  const headers = { Authorization: 'Bearer mock-kakao', 'Content-Type': 'application/json' }
  expect(await (await fetch(url, { headers })).json()).toEqual(wire)
  for (const patch of [
    { notificationTime: '24:00' },
    { notificationTime: '09:30' },
    { interestCategory: 'NEW' },
    { pushEnabled: 'false' },
  ]) {
    const response = await fetch(url, { method: 'PATCH', headers, body: JSON.stringify(patch) })
    expect(response.status).toBe(400)
  }
  expect(await (await fetch(url, { headers })).json()).toEqual(wire)
})

it('재발급은 두 토큰을 교체하고 이전 refresh token의 재사용을 거부한다', async () => {
  const post = (path: string, body: object) =>
    fetch(origin + '/api/v1/auth/' + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  const registration = await post('register', {
    provider: 'APPLE',
    idToken: 'mock-id-token-apple',
    ...wire,
  })
  const old = (await registration.json()) as { accessToken: string; refreshToken: string }
  expect((await post('refresh', {})).status).toBe(400)
  const refresh = await post('refresh', { refreshToken: old.refreshToken })
  expect(refresh.status).toBe(200)
  const renewed = (await refresh.json()) as typeof old
  expect(renewed.accessToken).not.toBe(old.accessToken)
  expect(renewed.refreshToken).not.toBe(old.refreshToken)
  expect((await post('refresh', { refreshToken: old.refreshToken })).status).toBe(401)
  expect(
    (await fetch(url, { headers: { Authorization: 'Bearer ' + old.accessToken } })).status,
  ).toBe(401)
  expect(
    await (
      await fetch(url, { headers: { Authorization: 'Bearer ' + renewed.accessToken } })
    ).json(),
  ).toEqual(wire)
})

it('닉네임 API에 직접 요청해도 금칙어와 중복을 거부하고 정리된 이름을 저장한다', async () => {
  const registration = await fetch(origin + '/api/v1/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider: 'KAKAO', idToken: 'mock-id-token-kakao', ...wire }),
  })
  const { accessToken } = (await registration.json()) as { accessToken: string }
  const headers = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + accessToken }
  const path = origin + '/api/v1/users/me/nickname'
  const patch = (nickname: string) =>
    fetch(path, { method: 'PATCH', headers, body: JSON.stringify({ nickname }) })
  expect((await patch('미 친')).status).toBe(400)
  expect((await patch('ㅂ ㅅ')).status).toBe(400)
  expect((await patch('  사과뜰각러 ')).status).toBe(409)
  expect(await (await patch('  새끼    고양이 ')).json()).toEqual({ nickname: '새끼 고양이' })
  expect((await patch('12345678901')).status).toBe(400)
  expect(await (await fetch(path, { headers })).json()).toEqual({ nickname: '새끼 고양이' })
})
