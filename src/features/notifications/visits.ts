import type { InboxItem } from './model'

// 서버의 개별 읽음과 기기에서 알림함을 열어 본 기록은 별개다. 본문은 저장하지 않는다.
const storageKey = 'banban.notifications.seen.v1'

export function visitedIds(): Set<string> {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    if (Array.isArray(ids)) return new Set(ids.filter((id) => typeof id === 'string'))
  } catch {
    // 저장소를 쓸 수 없는 환경에서는 서버의 읽음 상태를 따른다.
  }
  return new Set()
}

export function recordVisit(items: InboxItem[]) {
  try {
    const ids = items.filter((item) => !item.read).map((item) => item.id)
    localStorage.setItem(storageKey, JSON.stringify(ids))
  } catch {
    // 저장 실패가 알림 이동을 막지 않게 한다.
  }
}
