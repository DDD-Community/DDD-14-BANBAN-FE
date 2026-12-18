import { beforeEach, expect, it } from 'vitest'
import { demoRequest } from './demo'

beforeEach(() => localStorage.clear())

it('로그아웃 후 선택을 복원하고 탈퇴 후 온보딩을 다시 시작한다', async () => {
  const post = { method: 'POST', body: JSON.stringify({ provider: 'kakao' }) }
  expect(await demoRequest('/session')).toBeNull()
  expect((await demoRequest('/session', post))?.preferences).toBeNull()
  const preferences = { topic: 'game', purpose: 'tool', hour: 23, notifications: false }
  await demoRequest('/preferences', { method: 'PUT', body: JSON.stringify(preferences) })
  await demoRequest('/session', { method: 'DELETE' })
  expect((await demoRequest('/session', post))?.preferences).toEqual(preferences)
  await demoRequest('', { method: 'DELETE', body: JSON.stringify({ reasons: [], comment: '' }) })
  expect((await demoRequest('/session', post))?.preferences).toBeNull()
})

it('잘못된 선택을 저장하지 않는다', async () => {
  await demoRequest('/session', { method: 'POST', body: JSON.stringify({ provider: 'apple' }) })
  await expect(
    demoRequest('/preferences', {
      method: 'PUT',
      body: JSON.stringify({ topic: 'game', purpose: 'tool', hour: 24, notifications: false }),
    }),
  ).rejects.toThrow()
  expect((await demoRequest('/session'))?.preferences).toBeNull()
})
