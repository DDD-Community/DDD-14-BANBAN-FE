import { describe, expect, it } from 'vitest'
import type { CommentResponse } from '@/shared/api/community-contract'
import type { Comment } from '../model'
import { insertComment, toComments, updateComment } from './comments'

const response = (id: string, more: Partial<CommentResponse> = {}): CommentResponse => ({
  id,
  parentId: null,
  authorId: `user-${id}`,
  nickname: '졸린 수달',
  body: id,
  deleted: false,
  heartCount: 0,
  hearted: false,
  createdAt: '2026-12-30T09:00:00+09:00',
  updatedAt: '2026-12-30T09:00:00+09:00',
  ...more,
})

const comments = toComments([
  response('1'),
  response('2'),
  response('1-1', { parentId: '1' }),
  response('3'),
  response('1-2', { parentId: '1' }),
])

const shape = (list: Comment[]) =>
  list.map(({ id, replies }) => [id, ...replies.map((reply) => reply.id)].join('>'))

describe('toComments', () => {
  it('댓글은 최신이 앞에 오고, 답글은 달린 순서로 그 댓글 아래에 묶인다', () => {
    expect(shape(comments)).toEqual(['3', '2', '1>1-1>1-2'])
  })

  it('닉네임이 같은 댓글만 내 댓글로 본다', () => {
    const list = [response('1'), response('2', { nickname: '바쁜 다람쥐' })]
    expect(toComments(list, '바쁜 다람쥐').map(({ mine }) => mine)).toEqual([true, false])
    // 내 닉네임을 못 받았으면 모두 남의 댓글이다
    expect(toComments(list).some(({ mine }) => mine)).toBe(false)
  })

  it('지운 댓글은 쓴 사람과 내용 없이 자리만 남고, 내 댓글로 보지 않는다', () => {
    const erased = { authorId: null, nickname: null, body: null, deleted: true }
    const [comment] = toComments([response('1', erased), response('1-1', { parentId: '1' })])
    expect(comment).toMatchObject({ deleted: true, mine: false, content: '' })
    expect(comment?.replies).toHaveLength(1)
  })
})

it('댓글과 답글 가운데 고른 하나만 바꾼다', () => {
  const changed = updateComment(comments, '1-2', (reply) => ({ ...reply, liked: true }))
  const liked = changed.flatMap((item) => [item, ...item.replies]).filter((item) => item.liked)
  expect(liked.map(({ id }) => id)).toEqual(['1-2'])
})

it('새 댓글은 맨 위에, 답글은 그 댓글의 답글 맨 아래에 넣는다', () => {
  const [added] = toComments([response('새 글')])
  expect(shape(insertComment(comments, added!))).toEqual(['새 글', '3', '2', '1>1-1>1-2'])
  expect(shape(insertComment(comments, added!, '2'))).toEqual(['3', '2>새 글', '1>1-1>1-2'])
})
