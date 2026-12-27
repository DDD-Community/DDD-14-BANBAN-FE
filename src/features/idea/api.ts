import { contentRequest } from '@/features/account/public'
import type { RecentIdeasResponse } from '@/shared/api/ideas-contract'
import { toRecentIdeas } from './response'

/** 최근 3일 치 아이디어. TODO(서버 명세): 주소는 명세가 나오면 맞춘다 */
export async function fetchRecentIdeas(signal?: AbortSignal) {
  return toRecentIdeas(await contentRequest<RecentIdeasResponse>('/trend-ideas/recent', { signal }))
}
