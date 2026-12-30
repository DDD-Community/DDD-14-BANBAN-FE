import { expect, it } from 'vitest'
import { createTestQueryClient } from '@/shared/test/render'
import { communityKeys, updateCommentNickname } from './queries'
import type { Comment } from './model'

it('이미 방문한 상세의 내 댓글·답글만 즉시 변경하고 삭제한 글과 타인 정보는 보존한다', async () => {
  const client = createTestQueryClient()
  const mine: Comment = {
    id: 'a',
    mine: true,
    author: { id: 'me', nickname: '기존' },
    content: '본문',
    deleted: false,
    replies: [],
    liked: true,
    likeCount: 1,
  }
  const other = {
    ...mine,
    id: 'b',
    mine: false,
    author: { id: 'other', nickname: '타인' },
    replies: [{ ...mine, id: 'c' }],
  }
  const deleted = { ...mine, id: 'd', deleted: true, author: { id: '', nickname: '' } }
  for (const id of ['1', '2'])
    client.setQueryData(communityKeys.comments(id), [mine, other, deleted])
  client.setQueryData(communityKeys.reactions('1'), { count: 1 })
  await updateCommentNickname(client, '변경')
  for (const id of ['1', '2']) {
    const key = communityKeys.comments(id)
    expect(client.getQueryData(key)).toMatchObject([
      { author: { nickname: '변경' }, liked: true },
      { author: { nickname: '타인' }, replies: [{ author: { nickname: '변경' } }] },
      deleted,
    ])
    expect(client.getQueryState(key)?.isInvalidated).toBe(true)
  }
  expect(client.getQueryState(communityKeys.reactions('1'))?.isInvalidated).toBe(false)
})
