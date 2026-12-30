import { useEffect } from 'react'
import { recordVisit, visitedIds } from './visits'
import type { InboxItem } from './model'
import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchNotifications, fetchUnreadCount, markNotificationRead } from './api'

export const notificationKeys = {
  all: ['notifications'] as const,
  list: ['notifications', 'list'] as const,
  unread: ['notifications', 'unread'] as const,
}
export const inboxOptions = queryOptions({
  queryKey: notificationKeys.list,
  queryFn: ({ signal }) => fetchNotifications(signal),
  staleTime: 0,
  retry: false,
})
export const unreadOptions = queryOptions({
  queryKey: notificationKeys.unread,
  queryFn: async ({ client, signal }) => {
    // 홈에서 본 목록을 공유해 알림함에서 바로 뒤로 가도 방문 기록을 남긴다.
    const seen = visitedIds()
    const items = await client.fetchQuery(inboxOptions).catch(() => undefined)
    if (!items) return seen.size ? 0 : fetchUnreadCount(signal)
    return items.filter((item) => !item.read && !seen.has(item.id)).length
  },
  staleTime: 0,
  retry: false,
})

export function useInboxVisit(items: InboxItem[] | undefined) {
  const client = useQueryClient()
  useEffect(() => {
    void client.cancelQueries({ queryKey: notificationKeys.unread })
    client.setQueryData(unreadOptions.queryKey, 0)
    if (items) recordVisit(items)
  }, [client, items])
}

export function useMarkRead() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: markNotificationRead,
    retry: 1,
    onSuccess: (_, id) => {
      client.setQueryData(inboxOptions.queryKey, (items) =>
        items?.map((item) => (item.id === id ? { ...item, read: true } : item)),
      )
    },
    onSettled: () => client.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}
