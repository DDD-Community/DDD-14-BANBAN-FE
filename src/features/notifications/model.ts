import { ideaIdOf } from '@/features/idea'
import { daysAgo, formatMonthDay, todayInSeoul } from '@/shared/lib/date'

export type Destination =
  | { type: 'DAILY_IDEA'; date: string }
  | { type: 'REPLY'; date: string; categoryId: number; rank: number; commentId: string }

export type Message = Destination & { id: string; title: string; body: string }
export type InboxItem = Message & { createdAt: string; read: boolean }

function positive(value: unknown) {
  const n = typeof value === 'string' && /^[1-9]\d*$/.test(value) ? Number(value) : value
  return typeof n === 'number' && Number.isInteger(n) && n > 0 && n <= 2147483647 ? n : undefined
}

function destination(data: Record<string, unknown>): Destination | undefined {
  const { type, date, commentId } = data
  if (
    typeof date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date
  )
    return
  if (type === 'DAILY_IDEA') return { type, date }
  const categoryId = positive(data.categoryId)
  const rank = positive(data.rank)
  if (type === 'REPLY' && categoryId && rank && typeof commentId === 'string' && commentId.trim())
    return { type, date, categoryId, rank, commentId }
}

export function pushMessage({
  data,
  title,
  body,
}: {
  data?: unknown
  title?: string
  body?: string
}): Message | undefined {
  if (!data || typeof data !== 'object') return
  const target = destination(data as Record<string, unknown>)
  if (
    !target ||
    !('notificationId' in data) ||
    typeof data.notificationId !== 'string' ||
    !data.notificationId.trim()
  )
    return
  return {
    ...target,
    id: data.notificationId,
    title: title || (target.type === 'REPLY' ? '내 댓글에 답글이 달렸어요' : '오늘의 새 아이디어'),
    body: body ?? '',
  }
}

export function inboxItem(input: unknown): InboxItem {
  const invalid = new Error('알림 정보를 확인하지 못했어요.')
  if (!input || typeof input !== 'object') throw invalid
  const record = input as Record<string, unknown>
  const target = destination(record)
  const { id, title, body, createdAt, read } = record
  if (
    !target ||
    typeof id !== 'string' ||
    !id.trim() ||
    typeof title !== 'string' ||
    typeof body !== 'string' ||
    typeof createdAt !== 'string' ||
    !Number.isFinite(Date.parse(createdAt)) ||
    typeof read !== 'boolean'
  )
    throw invalid
  return { ...target, id, title, body, createdAt, read }
}

export function notificationLink(item: Destination) {
  return item.type === 'REPLY'
    ? ({
        to: '/ideas/$ideaId',
        params: { ideaId: ideaIdOf(item) },
        search: { comment: item.commentId },
      } as const)
    : ({ to: '/home', search: { date: item.date } } as const)
}

export function receivedAt(createdAt: string, now = new Date()) {
  const time = new Date(createdAt)
  const date = todayInSeoul(time)
  const days = daysAgo(date, todayInSeoul(now))
  if (days === 1) return '어제'
  if (days > 1) return formatMonthDay(date)
  const minutes = Math.floor((now.getTime() - time.getTime()) / 60000)
  if (minutes < 1) return '방금 전'
  return minutes < 60 ? minutes + '분 전' : Math.floor(minutes / 60) + '시간 전'
}
