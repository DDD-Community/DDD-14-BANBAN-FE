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

test('최근 3일 치 아이디어를 최신 날짜부터 준다', async () => {
  const { ideas } = await (await fetch(`${origin}/api/v1/trend-ideas/recent`)).json()
  assert.equal(ideas.length, 15)
  const dates = [...new Set(ideas.map(({ date }) => date))]
  assert.equal(dates.length, 3)
  assert.deepEqual(dates, [...dates].sort().reverse())
})

test('아이디어 세 값으로 저장하고 UUID 여러 개로 삭제한다', async () => {
  const api = `${origin}/api/v1`
  const { ideas } = await (await fetch(`${api}/trend-ideas/recent`)).json()
  const save = ({ categoryId, date, rank }) =>
    fetch(`${api}/bookmarks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ categoryId, date, rank }),
    })
  const first = await save(ideas[0])
  assert.equal(first.status, 201)
  const firstId = (await first.json()).id
  const duplicate = await save(ideas[0])
  assert.equal(duplicate.status, 409)
  assert.deepEqual(await duplicate.json(), { code: 'ALREADY_BOOKMARKED' })
  const missing = await save({ ...ideas[0], rank: 100 })
  assert.equal(missing.status, 404)
  assert.deepEqual(await missing.json(), { code: 'IDEA_NOT_FOUND' })

  const second = await save(ideas[1])
  assert.equal(second.status, 201)
  const secondId = (await second.json()).id
  const { count, items } = await (await fetch(`${api}/bookmarks`)).json()
  assert.equal(count, 2)
  assert.deepEqual(
    items.map(({ id }) => id),
    [secondId, firstId],
  )
  assert.equal(items[0].card.aiAnalysis.idea, ideas[1].idea_name)

  const deleted = await fetch(`${api}/bookmarks?ids=${firstId}&ids=${secondId}`, {
    method: 'DELETE',
  })
  assert.equal(deleted.status, 204)
  const empty = await fetch(`${api}/bookmarks`)
  assert.deepEqual(await empty.json(), { count: 0, items: [] })
})

test('댓글을 쓰거나 차단한 뒤에도 다음 댓글이 겹치지 않게 이어진다', async () => {
  const api = `${origin}/api/v1`
  // rank 2는 댓글이 여러 쪽인 예시다
  const comments = `${api}/ideas/2-2026-12-27-2/comments`
  const first = await (await fetch(comments)).json()
  assert.equal(first.items.length, 10)

  const written = await fetch(comments, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content: '새 댓글' }),
  })
  assert.equal(written.status, 201)
  // 커서로 쓰는 마지막 댓글이 사라져도 이어진다
  await fetch(`${api}/users/${encodeURIComponent(first.items.at(-1).author.id)}/block`, {
    method: 'POST',
  })

  const query = new URLSearchParams({ cursor: first.nextCursor })
  const second = await (await fetch(`${comments}?${query}`)).json()
  const seen = new Set(first.items.map(({ id }) => id))
  assert.equal(second.items.length, 10)
  assert.ok(second.items.every(({ id }) => !seen.has(id)))
  // 23개에서 하나 쓰고 한 사람을 차단했다
  assert.equal(second.totalCount, 23)
})
