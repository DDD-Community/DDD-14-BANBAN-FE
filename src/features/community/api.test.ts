import { expect, it, vi } from 'vitest'
import { contentRequest } from '@/features/account/public'
import { createComment, fetchComments } from './api'

vi.mock('@/features/account/public', () => ({ contentRequest: vi.fn() }))

it('알림이 가리키는 답글이 원댓글보다 앞서 와도 같은 카드의 댓글 아래에 넣는다', async () => {
  const parent = {
    id: 'c1',
    authorId: 'a',
    nickname: '유저',
    body: '원글',
    heartCount: 0,
    hearted: false,
    deleted: false,
  }
  const reply = { ...parent, id: 'c2', parentId: 'c1', body: '답글' }
  vi.mocked(contentRequest).mockResolvedValueOnce([reply, parent]).mockResolvedValueOnce(reply)
  const id = '18-2026-12-10-2'
  const path = '/trend-ideas/card-news/comments?categoryId=18&date=2026-12-10&rank=2'
  const page = await fetchComments(id, null)
  expect(contentRequest).toHaveBeenCalledWith(path, { signal: undefined })
  expect(page.items).toMatchObject([{ id: 'c1', replies: [{ id: 'c2', content: '답글' }] }])
  expect(await createComment(id, '답글', 'c1')).toMatchObject({ id: 'c2', mine: true })
  expect(contentRequest).toHaveBeenLastCalledWith(path, {
    method: 'POST',
    body: JSON.stringify({ body: '답글', parentId: 'c1' }),
  })
})
