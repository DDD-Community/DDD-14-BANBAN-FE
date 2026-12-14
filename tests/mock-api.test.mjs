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

test('트렌드 카드 세 값으로 저장하고 UUID 여러 개로 삭제한다', async () => {
  const api = `${origin}/api/v1`
  const preferences = await fetch(`${api}/users/me/preferences`)
  assert.equal((await preferences.json()).interestCategory, 'DEV_AI')

  const response = await fetch(`${api}/trend-ideas?categoryId=1`)
  assert.equal(response.status, 200)
  const { categoryId, date, cards } = await response.json()
  const save = (rank) =>
    fetch(`${api}/bookmarks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ categoryId, date, rank }),
    })
  const first = await save(cards[0].aiAnalysis.rank)
  assert.equal(first.status, 201)
  const firstId = (await first.json()).id
  const duplicate = await save(cards[0].aiAnalysis.rank)
  assert.equal(duplicate.status, 409)
  assert.deepEqual(await duplicate.json(), { code: 'ALREADY_BOOKMARKED' })
  const missing = await save(100)
  assert.equal(missing.status, 404)
  assert.deepEqual(await missing.json(), { code: 'IDEA_NOT_FOUND' })

  const second = await save(cards[1].aiAnalysis.rank)
  assert.equal(second.status, 201)
  const secondId = (await second.json()).id
  const { count, items } = await (await fetch(`${api}/bookmarks`)).json()
  assert.equal(count, 2)
  assert.deepEqual(
    items.map(({ id }) => id),
    [secondId, firstId],
  )
  assert.deepEqual(items[0].card, cards[1])

  const deleted = await fetch(`${api}/bookmarks?ids=${firstId}&ids=${secondId}`, {
    method: 'DELETE',
  })
  assert.equal(deleted.status, 204)
  const empty = await fetch(`${api}/bookmarks`)
  assert.deepEqual(await empty.json(), { count: 0, items: [] })
})
