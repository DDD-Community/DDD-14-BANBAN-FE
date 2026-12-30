import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const native = vi.hoisted(() => ({
  login: vi.fn(),
  loginWithApple: vi.fn(),
  readSession: vi.fn(),
  writeSession: vi.fn(),
  clearSession: vi.fn(),
}))
vi.mock('@/shared/platform/native-account', () => ({
  nativeAccount: () => Promise.resolve(native),
  supportsNativeAccount: () => Promise.resolve(true),
}))
const fetchMock = vi.fn<typeof fetch>()
const preferences = {
  topic: 'development',
  purpose: 'tool',
  hour: 8,
  notifications: false,
} as const
const serverPreferences = {
  interestCategory: 'DEV_AI',
  ideaType: 'PRACTICAL_TOOL',
  notificationTime: '08:00',
  pushEnabled: false,
}
const tokens = { accessToken: 'access', refreshToken: 'refresh' }
function deferredResponse() {
  let resolve: (response: Response) => void = () => {}
  const promise = new Promise<Response>((finish) => {
    resolve = finish
  })
  return { promise, resolve }
}
function respond(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status })
}
beforeEach(() => {
  vi.resetModules()
  vi.resetAllMocks()
  vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.com')
  vi.stubGlobal('fetch', fetchMock)
  native.login.mockResolvedValue({ idToken: 'kakao-id-token' })
  native.readSession.mockResolvedValue({})
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('카카오 서버 인증', () => {
  it('iOS Keychain에 세션이 없으면 로그인 전 상태로 시작한다', async () => {
    native.readSession.mockResolvedValue(undefined)
    const { restoreAccount } = await import('./server')
    await expect(restoreAccount()).resolves.toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })
  it('다른 기능의 조회도 저장된 세션을 복원하고 같은 인증 헤더를 사용한다', async () => {
    native.readSession.mockResolvedValue({ value: JSON.stringify(tokens) })
    fetchMock
      .mockResolvedValueOnce(respond(serverPreferences))
      .mockResolvedValueOnce(respond({ count: 0, items: [] }))
    const { requestWithSession } = await import('./server')
    await expect(requestWithSession('/bookmarks')).resolves.toEqual({ count: 0, items: [] })
    expect(fetchMock.mock.calls[1]?.[0]).toBe('https://api.example.com/api/v1/bookmarks')
    expect(new Headers(fetchMock.mock.calls[1]?.[1]?.headers).get('Authorization')).toBe(
      'Bearer access',
    )
  })
  it('ID 토큰을 전달하고 서버 설정을 기존 계정 모델로 변환한다', async () => {
    fetchMock
      .mockResolvedValueOnce(respond(tokens))
      .mockResolvedValueOnce(respond(serverPreferences))
    const { loginSocial } = await import('./server')
    await expect(loginSocial('kakao')).resolves.toEqual({ provider: 'kakao', preferences })
    expect(JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string)).toEqual({
      provider: 'KAKAO',
      idToken: 'kakao-id-token',
    })
    expect(native.writeSession).toHaveBeenCalledWith({
      value: JSON.stringify({ ...tokens, provider: 'kakao' }),
    })
  })
  it('미가입자는 온보딩 후 같은 ID 토큰으로 가입한다', async () => {
    fetchMock
      .mockResolvedValueOnce(respond({ code: 'USER_NOT_REGISTERED' }, 404))
      .mockResolvedValueOnce(respond(tokens, 201))
      .mockResolvedValueOnce(
        respond({ notificationTime: '08:00', pushEnabled: false, replyPushEnabled: true }),
      )
    const { loginSocial, updateServerPreferences } = await import('./server')
    await expect(loginSocial('kakao')).resolves.toEqual({ provider: 'kakao', preferences: null })
    await expect(updateServerPreferences(preferences)).resolves.toEqual({
      provider: 'kakao',
      preferences: { ...preferences, replyNotifications: true },
    })
    expect(JSON.parse(fetchMock.mock.calls[1]?.[1]?.body as string)).toEqual({
      provider: 'KAKAO',
      idToken: 'kakao-id-token',
      pushEnabled: false,
    })
    expect(fetchMock.mock.calls[2]?.[1]?.method).toBe('PATCH')
    expect(JSON.parse(fetchMock.mock.calls[2]?.[1]?.body as string)).toEqual({
      notificationTime: '08:00',
      pushEnabled: false,
    })
  })
  it('가입 선택값을 생략하고 가입 뒤 서버가 저장한 설정을 읽는다', async () => {
    const saved = { ...serverPreferences, interestCategory: 'FOOD', ideaType: 'MONETIZATION' }
    fetchMock
      .mockResolvedValueOnce(respond({ code: 'USER_NOT_REGISTERED' }, 404))
      .mockResolvedValueOnce(respond(tokens, 201))
      .mockResolvedValueOnce(respond(saved))
    const { loginSocial, updateServerPreferences } = await import('./server')
    await loginSocial('kakao')

    await expect(updateServerPreferences({ hour: 8, notifications: false })).resolves.toEqual({
      provider: 'kakao',
      preferences: { ...preferences, topic: 'food', purpose: 'business' },
    })
    expect(JSON.parse(fetchMock.mock.calls[1]?.[1]?.body as string)).toEqual({
      provider: 'KAKAO',
      idToken: 'kakao-id-token',
      pushEnabled: false,
    })
    expect(fetchMock.mock.calls[2]?.[0]).toBe('https://api.example.com/api/v1/users/me/preferences')
    expect(new Headers(fetchMock.mock.calls[2]?.[1]?.headers).get('Authorization')).toBe(
      'Bearer access',
    )
  })

  it('다른 404 오류를 미가입으로 취급하지 않는다', async () => {
    fetchMock.mockResolvedValueOnce(respond({ code: 'NOT_FOUND' }, 404))
    const { loginSocial } = await import('./server')
    await expect(loginSocial('kakao')).rejects.toThrow()
    expect(native.writeSession).not.toHaveBeenCalled()
  })
  it('네이티브 로그인 취소 시 서버 요청을 보내지 않는다', async () => {
    native.login.mockRejectedValue(new Error('취소'))
    const { loginSocial } = await import('./server')
    await expect(loginSocial('kakao')).rejects.toThrow('취소')
    expect(fetchMock).not.toHaveBeenCalled()
  })
  it('저장된 세션의 만료된 액세스 토큰을 재발급하고 재시도한다', async () => {
    native.readSession.mockResolvedValue({ value: JSON.stringify(tokens) })
    fetchMock
      .mockResolvedValueOnce(respond({}, 401))
      .mockResolvedValueOnce(respond({ accessToken: 'new', refreshToken: 'rotated' }))
      .mockResolvedValueOnce(respond(serverPreferences))
    const { restoreAccount } = await import('./server')
    await expect(restoreAccount()).resolves.toEqual({ provider: 'kakao', preferences })
    expect(new Headers(fetchMock.mock.calls[2]?.[1]?.headers).get('Authorization')).toBe(
      'Bearer new',
    )
  })
  it('만료된 리프레시 토큰은 삭제하고 로그인 전 상태로 돌아간다', async () => {
    native.readSession.mockResolvedValue({ value: JSON.stringify(tokens) })
    fetchMock.mockImplementation(() => Promise.resolve(respond({}, 401)))
    const { restoreAccount } = await import('./server')
    await expect(restoreAccount()).resolves.toBeNull()
    expect(native.clearSession).toHaveBeenCalled()
  })
  it('서버 장애 시 저장된 세션을 삭제하지 않는다', async () => {
    native.readSession.mockResolvedValue({ value: JSON.stringify(tokens) })
    fetchMock.mockResolvedValue(respond({}, 503))
    const { restoreAccount } = await import('./server')
    await expect(restoreAccount()).rejects.toThrow()
    expect(native.clearSession).not.toHaveBeenCalled()
  })
})

it('Apple 미가입자는 온보딩 후 APPLE로 가입하고 세션을 복원한다', async () => {
  native.loginWithApple.mockResolvedValue({ idToken: 'apple-id-token' })
  fetchMock
    .mockResolvedValueOnce(respond({ code: 'USER_NOT_REGISTERED' }, 404))
    .mockResolvedValueOnce(respond(tokens, 201))
    .mockResolvedValueOnce(respond(serverPreferences))
    .mockResolvedValueOnce(respond(serverPreferences))
  const { loginSocial, updateServerPreferences, restoreAccount } = await import('./server')
  await expect(loginSocial('apple')).resolves.toEqual({ provider: 'apple', preferences: null })
  expect(JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string)).toEqual({
    provider: 'APPLE',
    idToken: 'apple-id-token',
  })
  await expect(updateServerPreferences(preferences)).resolves.toEqual({
    provider: 'apple',
    preferences,
  })
  expect(JSON.parse(fetchMock.mock.calls[1]?.[1]?.body as string)).toEqual({
    provider: 'APPLE',
    idToken: 'apple-id-token',
    pushEnabled: false,
  })
  const value = JSON.stringify({
    ...tokens,
    provider: 'apple',
    choices: { topic: 'development', purpose: 'tool' },
  })
  expect(native.writeSession).toHaveBeenCalledWith({ value })
  native.readSession.mockResolvedValue({ value })
  await expect(restoreAccount()).resolves.toEqual({ provider: 'apple', preferences })
})

it('동시 401과 늦게 도착한 401이 같은 재발급 결과를 사용한다', async () => {
  native.readSession.mockResolvedValue({ value: JSON.stringify(tokens) })
  const { restoreAccount, requestWithSession } = await import('./server')
  fetchMock.mockResolvedValueOnce(respond(serverPreferences))
  await restoreAccount()
  fetchMock.mockClear()

  const delayed = deferredResponse()
  const renewal = deferredResponse()
  fetchMock.mockImplementation((url, init) => {
    if (typeof url === 'string' && url.endsWith('/auth/refresh')) return renewal.promise
    const header = new Headers(init?.headers).get('Authorization')
    if (header === 'Bearer new-access') return Promise.resolve(respond({ ok: true }))
    if (typeof url === 'string' && url.endsWith('/late')) return delayed.promise
    return Promise.resolve(respond({}, 401))
  })

  const first = requestWithSession('/bookmarks')
  const second = requestWithSession('/other')
  const late = requestWithSession('/late')
  await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(4))
  renewal.resolve(respond({ accessToken: 'new-access', refreshToken: 'new-refresh' }))
  await expect(Promise.all([first, second])).resolves.toEqual([{ ok: true }, { ok: true }])
  delayed.resolve(respond({}, 401))
  await expect(late).resolves.toEqual({ ok: true })
  expect(
    fetchMock.mock.calls.filter(
      ([url]) => typeof url === 'string' && url.endsWith('/auth/refresh'),
    ),
  ).toHaveLength(1)
  expect(native.clearSession).not.toHaveBeenCalled()
})

it('알림 설정만 있는 서버 응답을 읽고 답글 설정만 독립적으로 변경한다', async () => {
  const settings = { notificationTime: '09:00', pushEnabled: false, replyPushEnabled: true }
  native.readSession.mockResolvedValue({ value: JSON.stringify(tokens) })
  fetchMock
    .mockResolvedValueOnce(respond(settings))
    .mockResolvedValueOnce(respond({ ...settings, replyPushEnabled: false }))
  const { restoreAccount, serverPreferences } = await import('./server')
  expect((await restoreAccount())?.preferences).toEqual({
    hour: 9,
    notifications: false,
    replyNotifications: true,
  })
  expect(await serverPreferences({ replyNotifications: false })).toEqual({
    hour: 9,
    notifications: false,
    replyNotifications: false,
  })
  expect(JSON.parse(fetchMock.mock.calls[1]?.[1]?.body as string)).toEqual({
    replyPushEnabled: false,
  })
})

it('FCM 중복 등록을 건너뛰고 갱신과 로그아웃 때 삭제한 뒤 세션을 비운다', async () => {
  native.readSession.mockResolvedValue({ value: JSON.stringify(tokens) })
  fetchMock
    .mockResolvedValueOnce(respond(serverPreferences))
    .mockImplementation(() => Promise.resolve(new Response(null, { status: 204 })))
  const { restoreAccount, syncPushDevice, logoutServer } = await import('./server')
  await restoreAccount()
  const device = { platform: 'IOS', token: 'first+/=' } as const
  await Promise.all([syncPushDevice(device), syncPushDevice(device)])
  await syncPushDevice({ ...device, token: 'next' })
  await logoutServer()
  expect(
    fetchMock.mock.calls
      .slice(1)
      .map(([url, init]) => [init?.method, (url as string).split('/api/v1')[1]]),
  ).toEqual([
    ['PUT', '/users/me/device-tokens'],
    ['DELETE', '/users/me/device-tokens?token=first%2B%2F%3D'],
    ['PUT', '/users/me/device-tokens'],
    ['DELETE', '/users/me/device-tokens?token=next'],
    ['POST', '/auth/logout'],
  ])
  expect(JSON.parse(fetchMock.mock.calls[1]?.[1]?.body as string)).toEqual(device)
  expect(native.clearSession).toHaveBeenCalledOnce()
})
