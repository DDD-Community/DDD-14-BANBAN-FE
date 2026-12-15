import { ApiError, apiRequest } from '@/shared/api/client'
import type {
  BookmarksResponse,
  SaveBookmarkResponse,
  TrendIdeasResponse,
  UserPreferenceResponse,
} from '@/shared/api/ideas-contract'
import {
  categoryForId,
  categoryForInterest,
  categoryIdForInterest,
  interestForId,
  type InterestCategory,
} from '@/shared/lib/category'
import { coverImageFor } from './covers'
import type { CardNews } from './model'
import { parseIdeaId, toCardNews } from './response'

export interface IdeaCard extends CardNews {
  saved: boolean
  bookmarkId?: string
}

export interface TodayIdeas {
  date: string
  /** 온보딩에서 고른 관심 분야 */
  interest: InterestCategory
  nextIdeaAt: string | null
  ideas: IdeaCard[]
}

export async function fetchTodayIdeas(
  getSavedIdeas: () => Promise<IdeaCard[]>,
  signal?: AbortSignal,
): Promise<TodayIdeas> {
  const { interestCategory } = await apiRequest<UserPreferenceResponse>('/users/me/preferences', {
    signal,
  })
  const categoryId = categoryIdForInterest(interestCategory)
  const theme = categoryForInterest(interestCategory)
  const coverImage = coverImageFor(interestCategory)
  const response = await apiRequest<TrendIdeasResponse>(`/trend-ideas?categoryId=${categoryId}`, {
    signal,
  })
  const saved = new Map((await getSavedIdeas()).map((idea) => [idea.id, idea.bookmarkId]))

  return {
    date: response.date,
    interest: interestCategory,
    nextIdeaAt: null,
    ideas: response.cards.map((card) => {
      const idea = { ...toCardNews(card, response, theme), coverImage }
      const bookmarkId = saved.get(idea.id)
      return { ...idea, saved: saved.has(idea.id), bookmarkId }
    }),
  }
}

export async function fetchSavedIdeas(signal?: AbortSignal): Promise<IdeaCard[]> {
  const { items } = await apiRequest<BookmarksResponse>('/bookmarks', { signal })
  return items.map((item) => ({
    ...toCardNews(item.card, item, categoryForId(item.categoryId)),
    coverImage: coverImageFor(interestForId(item.categoryId)),
    saved: true,
    bookmarkId: item.id,
  }))
}

export async function fetchIdea(
  id: string,
  today: TodayIdeas | undefined,
  getSavedIdeas: () => Promise<IdeaCard[]>,
): Promise<IdeaCard> {
  const current = today?.ideas.find((idea) => idea.id === id)
  if (current) return current
  if (parseIdeaId(id)) {
    const saved = (await getSavedIdeas()).find((idea) => idea.id === id)
    if (saved) return saved
  }
  throw new IdeaNotFoundError(id)
}

export class IdeaNotFoundError extends Error {
  constructor(id: string) {
    super(`아이디어를 찾을 수 없어요: ${id}`)
    this.name = 'IdeaNotFoundError'
  }
}

export async function saveIdea(id: string): Promise<string | undefined> {
  const body = parseIdeaId(id)
  if (!body) throw new IdeaNotFoundError(id)
  try {
    const bookmark = await apiRequest<SaveBookmarkResponse>('/bookmarks', {
      method: 'POST',
      body: JSON.stringify(body),
    })
    return bookmark.id
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 409) throw error
  }
}

export function unsaveIdea(id: string, known?: IdeaCard[]) {
  return unsaveIdeas([id], known)
}

export async function unsaveIdeas(ids: string[], known: IdeaCard[] = []): Promise<void> {
  if (ids.length === 0) return
  const bookmarkIdByIdea = new Map(
    known.filter((idea) => idea.bookmarkId).map((idea) => [idea.id, idea.bookmarkId]),
  )
  if (ids.some((id) => !bookmarkIdByIdea.get(id))) {
    for (const idea of await fetchSavedIdeas()) bookmarkIdByIdea.set(idea.id, idea.bookmarkId)
  }
  const query = new URLSearchParams()
  for (const id of new Set(ids.map((id) => bookmarkIdByIdea.get(id)))) {
    if (id) query.append('ids', id)
  }
  if (query.size) await apiRequest(`/bookmarks?${query}`, { method: 'DELETE' })
}
