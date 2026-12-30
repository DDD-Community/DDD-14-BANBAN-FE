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
  queryFn: ({ signal }) => fetchUnreadCount(signal),
  staleTime: 0,
  retry: false,
})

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
