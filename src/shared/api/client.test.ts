import { afterEach, expect, it, vi } from 'vitest'
import { ApiError, apiRequest } from './client'
import { clearTokens, getAccessToken, setTokens } from './tokens'

function requestUrl(input: Parameters<typeof fetch>[0]) {
  return input instanceof Request ? input.url : input.toString()
}

afterEach(() => {
  clearTokens()
  vi.unstubAllGlobals()
})

it('동시 401은 토큰을 한 번만 재발급하고 두 요청을 다시 보낸다', async () => {
  setTokens({ accessToken: 'expired', refreshToken: 'refresh' })
  const fetchMock = vi.fn<typeof fetch>((url, options) => {
    if (requestUrl(url).endsWith('/auth/refresh')) {
      expect(options?.body).toBe(JSON.stringify({ refreshToken: 'refresh' }))
      return Promise.resolve(Response.json({ accessToken: 'new-access', refreshToken: 'rotated' }))
    }
    const valid = new Headers(options?.headers).get('Authorization') === 'Bearer new-access'
    return Promise.resolve(
      valid ? Response.json({ ok: true }) : new Response(null, { status: 401 }),
    )
  })
  vi.stubGlobal('fetch', fetchMock)

  await expect(
    Promise.all([apiRequest('/bookmarks'), apiRequest('/users/me/preferences')]),
  ).resolves.toEqual([{ ok: true }, { ok: true }])
  expect(
    fetchMock.mock.calls.filter(([url]) => requestUrl(url).endsWith('/auth/refresh')),
  ).toHaveLength(1)
  expect(getAccessToken()).toBe('new-access')
})

it('재발급에 실패하면 토큰을 비우고 최초 요청의 API 오류를 전달한다', async () => {
  setTokens({ accessToken: 'expired', refreshToken: 'refresh' })
  const fetchMock = vi.fn(() =>
    Promise.resolve(Response.json({ code: 'UNAUTHORIZED' }, { status: 401 })),
  )
  vi.stubGlobal('fetch', fetchMock)

  await expect(apiRequest('/bookmarks')).rejects.toMatchObject({
    name: 'ApiError',
    status: 401,
    code: 'UNAUTHORIZED',
  } satisfies Partial<ApiError>)
  expect(getAccessToken()).toBeUndefined()
  expect(fetchMock).toHaveBeenCalledTimes(2)
})

it('재발급 뒤에도 401이면 다시 재발급하지 않고 토큰을 지운다', async () => {
  setTokens({ accessToken: 'expired', refreshToken: 'refresh' })
  const fetchMock = vi.fn<typeof fetch>((url) =>
    Promise.resolve(
      requestUrl(url).endsWith('/auth/refresh')
        ? Response.json({ accessToken: 'new-access', refreshToken: 'rotated' })
        : new Response(null, { status: 401 }),
    ),
  )
  vi.stubGlobal('fetch', fetchMock)

  await expect(apiRequest('/bookmarks')).rejects.toMatchObject({ status: 401 })
  expect(fetchMock).toHaveBeenCalledTimes(3)
  expect(getAccessToken()).toBeUndefined()
})
