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
  const { ideas } = await (await fetch(`${origin}/api/v1/trend-ideas/card-news/recent`)).json()
  assert.equal(ideas.length, 15)
  const dates = [...new Set(ideas.map(({ date }) => date))]
  assert.equal(dates.length, 3)
  assert.deepEqual(dates, [...dates].sort().reverse())
})

test('아이디어 세 값으로 저장하고 UUID 여러 개로 삭제한다', async () => {
  const api = `${origin}/api/v1`
  const { ideas } = await (await fetch(`${api}/trend-ideas/card-news/recent`)).json()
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
  assert.equal(items[0].card.keyword, ideas[1].keyword)

  const deleted = await fetch(`${api}/bookmarks?ids=${firstId}&ids=${secondId}`, {
    method: 'DELETE',
  })
  assert.equal(deleted.status, 204)
  const empty = await fetch(`${api}/bookmarks`)
  assert.deepEqual(await empty.json(), { count: 0, items: [] })
})

const json = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

test('댓글은 실제 서버처럼 답글과 한 목록에 오래된 것부터 온다', async () => {
  const api = `${origin}/api/v1`
  const comments = `${api}/trend-ideas/card-news/comments?categoryId=4&date=2026-12-27&rank=1`
  const list = async () => (await fetch(comments)).json()
  const before = await list()
  assert.equal(before.length, 5)

  const written = await fetch(comments, json('POST', { body: '새 댓글' }))
  assert.equal(written.status, 201)
  const comment = await written.json()
  assert.equal((await list()).at(-1).id, comment.id)

  const answered = await fetch(comments, json('POST', { body: '답글', parentId: comment.id }))
  const reply = await answered.json()
  assert.equal(reply.parentId, comment.id)
  // 답글에는 답글을 달 수 없다
  const nested = await fetch(comments, json('POST', { body: '답글', parentId: reply.id }))
  assert.equal(nested.status, 404)
})

test('지운 댓글은 답글이 남아 있을 때만 자리가 남는다', async () => {
  const api = `${origin}/api/v1`
  const comments = `${api}/trend-ideas/card-news/comments?categoryId=5&date=2026-12-27&rank=3`
  const post = async (body) => (await fetch(comments, json('POST', body))).json()
  const parent = await post({ body: '댓글' })
  const reply = await post({ body: '답글', parentId: parent.id })

  const remove = ({ id }) => fetch(`${api}/comments/${id}`, { method: 'DELETE' })
  assert.equal((await remove(parent)).status, 204)
  const [erased, left] = await (await fetch(comments)).json()
  assert.deepEqual(
    [erased.deleted, erased.authorId, erased.nickname, erased.body],
    [true, null, null, null],
  )
  assert.equal(left.id, reply.id)
  assert.equal((await remove(parent)).status, 404)

  await remove(reply)
  assert.deepEqual(await (await fetch(comments)).json(), [])
})

test('차단하면 그 사람의 댓글과 거기 달린 답글이 빠지고, 내 댓글은 신고할 수 없다', async () => {
  const api = `${origin}/api/v1`
  const comments = `${api}/trend-ideas/card-news/comments?categoryId=2&date=2026-12-26&rank=1`
  const [first] = await (await fetch(comments)).json()
  await fetch(comments, json('POST', { body: '답글', parentId: first.id }))
  const mine = await (await fetch(comments, json('POST', { body: '내 댓글' }))).json()

  const report = (id) => fetch(`${api}/comments/${id}/reports`, json('POST', { reason: '광고' }))
  assert.equal((await report(first.id)).status, 204)
  assert.equal((await report(mine.id)).status, 400)

  const blocked = await fetch(`${api}/users/me/blocks/${encodeURIComponent(first.authorId)}`, {
    method: 'PUT',
  })
  assert.equal(blocked.status, 204)
  const after = await (await fetch(comments)).json()
  assert.ok(after.every(({ id, parentId }) => id !== first.id && parentId !== first.id))
})

test('내 댓글과 답글을 한 번에 삭제하고 상세와 보관함에 같은 결과를 반영한다', async () => {
  const api = origin + '/api/v1'
  const mine = api + '/users/me/comments'
  const get = async (url) => (await fetch(url)).json()
  const remove = (ids) =>
    fetch(mine + '?' + new URLSearchParams(ids.map((id) => ['ids', id])), { method: 'DELETE' })
  const {
    items: [seed],
  } = await get(mine)
  const [, categoryId, date, rank] = /^(\d+)-(.+)-(\d+)$/.exec(seed.ideaId)
  const query = new URLSearchParams({ categoryId, date, rank })
  const detail = `${api}/trend-ideas/card-news/comments?${query}`
  const post = async (body) => (await fetch(detail, json('POST', body))).json()
  const other = (await get(detail)).find(({ id }) => id !== seed.id)
  const comment = await post({ body: '보관함 테스트' })
  const reply = await post({ body: '답글 테스트', parentId: seed.id })
  assert.equal((await remove([])).status, 400)
  assert.equal((await remove([comment.id, other.id])).status, 403)
  const { items } = await get(mine)
  assert.deepEqual(
    items.slice(0, 2).map((item) => item.id),
    [reply.id, comment.id],
  )
  assert.equal(items.find((item) => item.id === seed.id).replyCount, seed.replyCount + 1)
  const deleted = await remove([comment.id, reply.id])
  assert.equal(deleted.status, 200)
  assert.deepEqual(await deleted.json(), await get(mine))
  assert.deepEqual(
    (await get(mine)).items.find((item) => item.id === seed.id),
    seed,
  )
  const after = await get(detail)
  assert.ok(!after.some((item) => item.id === reply.id || item.id === comment.id))
  assert.ok(after.some((item) => item.id === other.id))
})
