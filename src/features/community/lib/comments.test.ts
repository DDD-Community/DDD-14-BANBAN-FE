import { describe, expect, it } from 'vitest'
import type { Comment } from '../model'
import { insertComment, mapComments, type CommentsData } from './comments'

const comment = (id: string, author: string, replies: Comment[] = []): Comment => ({
  id,
  author: { id: author, nickname: author },
  mine: false,
  content: id,
  likeCount: 0,
  liked: false,
  replies,
})

const data: CommentsData = {
  pageParams: [null, 'next'],
  pages: [
    { totalCount: 3, nextCursor: 'next', items: [comment('1', '수달'), comment('2', '고래')] },
    { totalCount: 3, nextCursor: null, items: [comment('3', '판다', [comment('3-1', '고래')])] },
  ],
}

const shape = (value: CommentsData | undefined) =>
  value?.pages.map(({ totalCount, items }) => [
    totalCount,
    ...items.map(({ id, replies }) => [id, ...replies.map((reply) => reply.id)].join('>')),
  ])

describe('mapComments', () => {
  it('뺀 댓글만큼 모든 쪽의 댓글 수를 줄이고, 답글은 세지 않는다', () => {
    const withoutWhale = mapComments(data, (item) => (item.author.id === '고래' ? undefined : item))

    expect(shape(withoutWhale)).toEqual([
      [2, '1'],
      [2, '3'],
    ])
  })

  it('아직 받은 댓글이 없으면 그대로 둔다', () => {
    expect(mapComments(undefined, (item) => item)).toBeUndefined()
  })
})

describe('insertComment', () => {
  it('새 댓글은 맨 위에 넣고 댓글 수를 늘린다', () => {
    expect(shape(insertComment(data, comment('새 댓글', '나')))).toEqual([
      [4, '새 댓글', '1', '2'],
      [4, '3>3-1'],
    ])
  })

  it('답글은 그 댓글의 답글 맨 아래에 넣고 댓글 수는 그대로 둔다', () => {
    expect(shape(insertComment(data, comment('새 답글', '나'), '3'))).toEqual([
      [3, '1', '2'],
      [3, '3>3-1>새 답글'],
    ])
  })
})
