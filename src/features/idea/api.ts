import { contentRequest } from '@/features/account/public'
import { ApiError } from '@/shared/api/client'
import type {
  BookmarksResponse,
  IdeaDetailResponse,
  RecentIdeasResponse,
  SaveBookmarkResponse,
} from '@/shared/api/ideas-contract'
import { ideaIdOf, parseIdeaId } from './idea-id'
import type { Idea } from './model'
import { toIdea, toRecentIdeas } from './response'

/** 최근 3일 치 아이디어 */
export async function fetchRecentIdeas(signal?: AbortSignal) {
  return toRecentIdeas(
    await contentRequest<RecentIdeasResponse>('/trend-ideas/card-news/recent', { signal }),
  )
}

export class IdeaNotFoundError extends Error {
  constructor(id: string) {
    super(`아이디어를 찾을 수 없어요: ${id}`)
    this.name = 'IdeaNotFoundError'
  }
}

function sourceOf(id: string) {
  const source = parseIdeaId(id)
  if (!source) throw new IdeaNotFoundError(id)
  return source
}

/** 상세·댓글처럼 아이디어 하나에 딸린 주소. 서버는 아이디어 ID 대신 분야·날짜·순위를 받는다 */
export function ideaPath(id: string, resource: 'detail' | 'comments') {
  const { categoryId, date, rank } = sourceOf(id)
  const query = new URLSearchParams({ categoryId: String(categoryId), date, rank: String(rank) })
  return `/trend-ideas/card-news/${resource}?${query}`
}

export async function fetchIdea(id: string, signal?: AbortSignal): Promise<Idea> {
  try {
    const detail = await contentRequest<IdeaDetailResponse>(ideaPath(id, 'detail'), { signal })
    const idea = toIdea(detail)
    if (idea) return idea
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 404) throw error
  }
  throw new IdeaNotFoundError(id)
}

/** 저장한 아이디어와 보관함 ID. 저장을 풀 때 보관함 ID가 필요하다 */
export interface SavedIdea {
  ideaId: string
  bookmarkId?: string
}

export async function fetchSavedIds(signal?: AbortSignal): Promise<SavedIdea[]> {
  const { items } = await contentRequest<BookmarksResponse>('/bookmarks', { signal })
  return items.map(({ id, categoryId, date, card }) => ({
    ideaId: ideaIdOf({ categoryId, date, rank: card.aiAnalysis.rank }),
    bookmarkId: id,
  }))
}

export async function saveIdea(id: string) {
  try {
    await contentRequest<SaveBookmarkResponse>('/bookmarks', {
      method: 'POST',
      body: JSON.stringify(sourceOf(id)),
    })
  } catch (error) {
    // 이미 저장돼 있으면(다른 기기에서 저장 등) 저장된 것으로 본다
    if (!(error instanceof ApiError) || error.status !== 409) throw error
  }
}

export async function unsaveIdea(id: string) {
  const saved = (await fetchSavedIds()).find(({ ideaId }) => ideaId === id)
  if (saved?.bookmarkId)
    await contentRequest(`/bookmarks?ids=${saved.bookmarkId}`, { method: 'DELETE' })
}
