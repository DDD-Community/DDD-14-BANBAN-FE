import { afterEach, expect, it, vi } from 'vitest'
import { deleteMyComments, fetchMyComments } from './api'

vi.mock('@/shared/platform/native-account', () => ({
  supportsNativeAccount: () => Promise.resolve(true),
  nativeAccount: () =>
    Promise.resolve({
      readSession: () =>
        Promise.resolve({
          value: JSON.stringify({ accessToken: 'access', refreshToken: 'refresh' }),
        }),
    }),
}))

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

it('앱 세션으로 내가 작성한 답글을 조회하고 같은 인증 헤더로 삭제한다', async () => {
  vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.com')
  vi.stubEnv('VITE_ACCOUNT_DEMO', 'false')
  const id = '1fbab270-a56a-4296-a97f-a7fbd4b9be76'
  const reply = {
    id,
    parentId: 'parent',
    nickname: '뜰각러',
    body: '답글 내용',
    heartCount: 3,
    categoryId: 18,
    date: '2026-12-27',
    rank: 2,
  }
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(
      Response.json({ notificationTime: '08:00', pushEnabled: false, replyPushEnabled: false }),
    )
    .mockResolvedValueOnce(Response.json([reply]))
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
  vi.stubGlobal('fetch', request)
  const signal = new AbortController().signal
  await expect(fetchMyComments(signal)).resolves.toMatchObject([
    { id, ideaId: '18-2026-12-27-2', content: reply.body, likeCount: 3, parentId: reply.parentId },
  ])
  await expect(deleteMyComments([id])).resolves.toEqual([])
  const headers = { Authorization: 'Bearer access' }
  expect(request).toHaveBeenCalledWith(
    'https://api.example.com/api/v1/users/me/comments',
    expect.objectContaining({ method: 'GET', signal, headers }),
  )
  expect(request).toHaveBeenLastCalledWith(
    'https://api.example.com/api/v1/comments/' + id,
    expect.objectContaining({ method: 'DELETE', headers }),
  )
})
