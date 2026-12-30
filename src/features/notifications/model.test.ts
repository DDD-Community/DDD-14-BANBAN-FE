import { it, expect } from 'vitest'
import { inboxItem, notificationLink, pushMessage, receivedAt } from './model'
const data = {
  type: 'REPLY',
  notificationId: 'n1',
  date: '2026-12-10',
  categoryId: '18',
  rank: '2',
  commentId: 'reply',
}
it('FCM 문자열과 알림함 숫자 응답에서 같은 답글로 이동한다', () => {
  const notification = pushMessage({ data, title: '답글', body: '내용' })
  const item = inboxItem({
    ...data,
    id: 'n1',
    rank: 2,
    categoryId: 18,
    title: '답글',
    body: '내용',
    read: false,
    createdAt: '2026-12-10T02:00:00Z',
  })
  expect(item).toEqual({ ...notification, read: false, createdAt: '2026-12-10T02:00:00Z' })
  expect(notificationLink(item)).toEqual({
    to: '/ideas/$ideaId',
    params: { ideaId: '18-2026-12-10-2' },
    search: { comment: 'reply' },
  })
})
it('새 아이디어는 알림 기준일로 이동하고 잘못된 링크는 거부한다', () => {
  const item = pushMessage({
    data: { type: 'DAILY_IDEA', notificationId: 'daily', date: '2026-12-10' },
  })
  expect(item && notificationLink(item)).toEqual({ to: '/home', search: { date: '2026-12-10' } })
  for (const patch of [
    { notificationId: '' },
    { commentId: '' },
    { date: '2026-02-30' },
    { categoryId: '-1' },
    { rank: '2a' },
    { type: 'URL' },
  ])
    expect(pushMessage({ data: { ...data, ...patch } })).toBeUndefined()
  expect(() => inboxItem({})).toThrow()
  expect(receivedAt('2026-12-10T14:59:00Z', new Date('2026-12-10T15:01:00Z'))).toBe('어제')
})
