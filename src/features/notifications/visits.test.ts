import { QueryClient } from '@tanstack/react-query'
import { afterEach, expect, it, vi } from 'vitest'
import * as api from './api'
import { unreadOptions } from './queries'
import { recordVisit } from './visits'

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

it('같은 개수라도 방문 이후 추가된 미확인 알림에만 빨간 점을 표시한다', async () => {
  const client = new QueryClient()
  const item = {
    id: 'old',
    type: 'DAILY_IDEA' as const,
    date: '2026-12-30',
    createdAt: '2026-12-30T00:00:00Z',
    read: false,
    title: '제목',
    body: '내용',
  }
  const list = vi.spyOn(api, 'fetchNotifications').mockResolvedValue([item])
  expect(await client.fetchQuery(unreadOptions)).toBe(1)
  recordVisit([item])
  expect(await client.fetchQuery(unreadOptions)).toBe(0)
  expect(item.read).toBe(false)
  list.mockResolvedValue([{ ...item, id: 'new' }])
  expect(await client.fetchQuery(unreadOptions)).toBe(1)
  list.mockResolvedValue([{ ...item, id: 'new', read: true }])
  expect(await client.fetchQuery(unreadOptions)).toBe(0)
})
