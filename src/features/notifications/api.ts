import { contentRequest } from '@/features/account/public'
import { inboxItem } from './model'

export async function fetchNotifications(signal?: AbortSignal) {
  const result = await contentRequest<{ notifications: unknown[] }>('/notifications', { signal })
  if (!Array.isArray(result?.notifications)) throw new Error('알림 목록을 확인하지 못했어요.')
  return result.notifications.map(inboxItem)
}

export async function fetchUnreadCount(signal?: AbortSignal) {
  const { count } = await contentRequest<{ count: number }>('/notifications/unread-count', {
    signal,
  })
  if (!Number.isSafeInteger(count) || count < 0)
    throw new Error('읽지 않은 알림 수를 확인하지 못했어요.')
  return count
}

export function markNotificationRead(id: string) {
  return contentRequest('/notifications/' + encodeURIComponent(id) + '/read', { method: 'PUT' })
}
