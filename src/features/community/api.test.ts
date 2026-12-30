import { beforeEach, expect, it, vi } from 'vitest'
import { contentRequest } from '@/features/account/public'
import type { CommentResponse } from '@/shared/api/community-contract'
import { createComment, fetchComments } from './api'

vi.mock('@/features/account/public', () => ({ contentRequest: vi.fn() }))
beforeEach(() => void vi.mocked(contentRequest).mockReset())

const parent: CommentResponse = {
  id: 'c1',
  parentId: null,
  authorId: 'a',
  nickname: '유저',
  body: '원글',
  heartCount: 0,
  hearted: false,
  deleted: false,
  createdAt: '2026-12-10T09:00:00+09:00',
  updatedAt: '2026-12-10T09:00:00+09:00',
}
const id = '18-2026-12-10-2'

it('알림이 가리키는 답글이 원댓글보다 앞서 와도 같은 카드의 댓글 아래에 넣는다', async () => {
  const reply = { ...parent, id: 'c2', parentId: 'c1', body: '답글' }
  vi.mocked(contentRequest)
    .mockResolvedValueOnce([reply, parent])
    .mockResolvedValueOnce({ nickname: '다른 사람' })
    .mockResolvedValueOnce(reply)
  const path = '/trend-ideas/card-news/comments?categoryId=18&date=2026-12-10&rank=2'
  expect(await fetchComments(id)).toMatchObject([
    { id: 'c1', mine: false, replies: [{ id: 'c2', content: '답글' }] },
  ])
  expect(contentRequest).toHaveBeenCalledWith(path, { signal: undefined })
  expect(await createComment(id, '답글', 'c1')).toMatchObject({ id: 'c2', mine: true })
  expect(contentRequest).toHaveBeenLastCalledWith(path, {
    method: 'POST',
    body: JSON.stringify({ body: '답글', parentId: 'c1' }),
  })
})

it('내 닉네임을 못 받아도 댓글은 보여 준다', async () => {
  vi.mocked(contentRequest)
    .mockResolvedValueOnce([parent])
    .mockRejectedValueOnce(new Error('network'))
  expect(await fetchComments(id)).toMatchObject([{ id: 'c1', mine: false }])
})
