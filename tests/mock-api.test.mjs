import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { setupServer } from 'msw/node'
import { createMockHandlers } from '../src/shared/mocks/handlers.ts'

const origin = 'http://banban.test'
const server = setupServer(...createMockHandlers(origin))

before(() => server.listen({ onUnhandledFrame: 'error' }))
after(() => server.close())

test('기본 요청은 200과 정상 상태를 반환한다', async () => {
  const response = await fetch(`${origin}/__mock/health`)
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { status: 'ok' })
})

test('실패 시나리오는 503과 오류 코드를 반환한다', async () => {
  const response = await fetch(`${origin}/__mock/health?scenario=error`)
  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), { error: 'MOCK_UNAVAILABLE' })
})
