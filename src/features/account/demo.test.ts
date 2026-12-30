import { beforeEach, expect, it } from 'vitest'
import { demoNickname, demoRequest } from './demo'

beforeEach(() => localStorage.clear())

const defaults = { topic: 'development', purpose: 'tool', hour: 8, notifications: false }

it.each(['apple', 'kakao'])('%s 신규 계정은 첫 로그인에서만 알림을 묻는다', async (provider) => {
  const post = { method: 'POST', body: JSON.stringify({ provider }) }
  expect(await demoRequest('/session', post)).toEqual({
    provider,
    preferences: defaults,
    showNotificationPrompt: true,
  })
  const restored = { provider, preferences: defaults }
  expect(await demoRequest('/session')).toEqual(restored)
  await demoRequest('/session', { method: 'DELETE' })
  expect(await demoRequest('/session', post)).toEqual(restored)
})

it('이전 빌드의 미완료 세션도 한 번만 초기화한다', async () => {
  localStorage.setItem('banban.demo.provider', 'apple')
  expect(await demoRequest('/session')).toEqual({
    provider: 'apple',
    preferences: defaults,
    showNotificationPrompt: true,
  })
  expect(await demoRequest('/session')).toEqual({ provider: 'apple', preferences: defaults })
})

it('로그아웃 후 선택을 복원하고 탈퇴 후 기본값으로 다시 가입한다', async () => {
  const post = { method: 'POST', body: JSON.stringify({ provider: 'kakao' }) }
  expect(await demoRequest('/session')).toBeNull()
  expect((await demoRequest('/session', post))?.preferences).toEqual(defaults)
  const preferences = { topic: 'game', purpose: 'tool', hour: 23, notifications: false }
  await demoRequest('/preferences', { method: 'PUT', body: JSON.stringify(preferences) })
  await demoRequest('/session', { method: 'DELETE' })
  expect((await demoRequest('/session', post))?.preferences).toEqual(preferences)
  await demoRequest('', { method: 'DELETE', body: JSON.stringify({ reasons: [], comment: '' }) })
  expect((await demoRequest('/session', post))?.preferences).toEqual(defaults)
})

it('잘못된 선택을 저장하지 않는다', async () => {
  await demoRequest('/session', { method: 'POST', body: JSON.stringify({ provider: 'apple' }) })
  await expect(
    demoRequest('/preferences', {
      method: 'PUT',
      body: JSON.stringify({ topic: 'game', purpose: 'tool', hour: 24, notifications: false }),
    }),
  ).rejects.toThrow()
  expect((await demoRequest('/session'))?.preferences).toEqual(defaults)
})

it('기기 내 계정도 금지 표현과 다른 계정의 닉네임을 거부하고 실패 시 기존 이름을 보존한다', async () => {
  const login = (provider: string) =>
    demoRequest('/session', { method: 'POST', body: JSON.stringify({ provider }) })
  await login('kakao')
  expect(demoNickname('  새끼    고양이 ')).toBe('새끼 고양이')
  await demoRequest('/session', { method: 'DELETE' })
  await login('apple')
  const original = demoNickname()
  expect(() => demoNickname('새끼    고양이')).toThrow('NICKNAME_ALREADY_EXISTS')
  expect(() => demoNickname('ㅂ ㅅ')).toThrow('INVALID_INPUT')
  expect(demoNickname()).toBe(original)
})
