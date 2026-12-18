import { ApiError } from '@/shared/api/client'
import { contentRequest as apiRequest } from '@/features/account/public'
import type {
  BookmarksResponse,
  CardNewsDetailResponse,
  CardNewsListResponse,
  SaveBookmarkRequest,
  SaveBookmarkResponse,
  UserPreferenceResponse,
} from '@/shared/api/ideas-contract'
import {
  categoryForId,
  categoryForInterest,
  categoryIdForInterest,
  interestForId,
  type InterestCategory,
} from '@/shared/lib/category'
import { coverFor } from './covers'
import { nextIdeaAt } from './next-idea'
import type { CardNews } from './model'
import { ideaIdOf, parseIdeaId, toCardNews, toCardNewsFromDetail } from './response'

export interface IdeaCard extends CardNews {
  saved: boolean
  bookmarkId?: string
}

export interface TodayIdeas {
  date: string | null
  /** 온보딩에서 고른 관심 분야 */
  interest: InterestCategory
  nextIdeaAt: string | null
  ideas: IdeaCard[]
}

export async function fetchTodayIdeas(
  getSavedIdeas: () => Promise<IdeaCard[]>,
  signal?: AbortSignal,
): Promise<TodayIdeas> {
  if (import.meta.env.VITE_ACCOUNT_DEMO === 'true')
    return (await import('./demo')).fetchTodayIdeas()
  const { interestCategory, notificationTime } = await apiRequest<UserPreferenceResponse>(
    '/users/me/preferences',
    { signal },
  )
  // 다음 아이디어는 설정한 받는 시간에 열린다
  const opensAt = notificationTime ? nextIdeaAt(notificationTime) : null
  const categoryId = categoryIdForInterest(interestCategory)
  const theme = categoryForInterest(interestCategory)
  const list = await apiRequest<CardNewsListResponse>(
    `/trend-ideas/card-news?categoryId=${categoryId}`,
    { signal },
  )
  const { date } = list
  if (!date || list.cards.length === 0)
    return { date: null, interest: interestCategory, nextIdeaAt: opensAt, ideas: [] }
  const [saved, details] = await Promise.all([
    getSavedIdeas(),
    Promise.all(
      list.cards.map(({ rank }) =>
        fetchCardNewsDetail({ categoryId: list.categoryId, date, rank }, signal),
      ),
    ),
  ])
  const bookmarkIds = new Map(saved.map((idea) => [idea.id, idea.bookmarkId]))

  return {
    date,
    interest: interestCategory,
    nextIdeaAt: opensAt,
    ideas: details.map((detail) => {
      const idea = {
        ...toCardNewsFromDetail(detail, theme),
        ...coverFor(interestCategory, detail.imageUrl),
      }
      return { ...idea, saved: bookmarkIds.has(idea.id), bookmarkId: bookmarkIds.get(idea.id) }
    }),
  }
}

function fetchCardNewsDetail(
  { categoryId, date, rank }: SaveBookmarkRequest,
  signal?: AbortSignal,
) {
  const query = new URLSearchParams({ categoryId: String(categoryId), date, rank: String(rank) })
  return apiRequest<CardNewsDetailResponse>(`/trend-ideas/card-news/detail?${query}`, { signal })
}

async function fetchBookmarkItems(signal?: AbortSignal) {
  const { items } = await apiRequest<BookmarksResponse>('/bookmarks', { signal })
  if (!Array.isArray(items)) throw new Error('보관함 응답을 확인하지 못했어요.')
  return items
}

async function fetchDetailOrUndefined(source: SaveBookmarkRequest, signal?: AbortSignal) {
  try {
    return await fetchCardNewsDetail(source, signal)
  } catch {
    return undefined
  }
}

export async function fetchSavedIdeas(signal?: AbortSignal): Promise<IdeaCard[]> {
  if (import.meta.env.VITE_ACCOUNT_DEMO === 'true')
    return (await import('./demo')).fetchSavedIdeas()
  const items = await fetchBookmarkItems(signal)
  /*
   * TODO(백엔드 확인): 보관함 목록에 카드뉴스 문구가 없어 저장한 카드마다 detail을 한 번씩 부른다.
   * 목록 응답에 제목·후킹 문구가 들어오면 이 요청은 뺀다. detail이 실패한 카드는 저장 당시 카드 값으로 그린다.
   */
  return Promise.all(
    items.map(async (item) => {
      const category = categoryForId(item.categoryId)
      const source = {
        categoryId: item.categoryId,
        date: item.date,
        rank: item.card.aiAnalysis.rank,
      }
      const detail = await fetchDetailOrUndefined(source, signal)
      return {
        ...(detail?.card
          ? toCardNewsFromDetail(detail, category)
          : toCardNews(item.card, item, category)),
        ...coverFor(interestForId(item.categoryId), detail?.imageUrl),
        saved: true,
        bookmarkId: item.id,
      }
    }),
  )
}

export async function fetchIdea(
  id: string,
  today: TodayIdeas | undefined,
  getSavedIdeas: () => Promise<IdeaCard[]>,
): Promise<IdeaCard> {
  if (import.meta.env.VITE_ACCOUNT_DEMO === 'true') return (await import('./demo')).fetchIdea(id)
  const current = today?.ideas.find((idea) => idea.id === id)
  if (current) return current
  const source = parseIdeaId(id)
  if (!source) throw new IdeaNotFoundError(id)
  const saved = (await getSavedIdeas()).find((idea) => idea.id === id)
  if (saved) return saved
  // 오늘 목록·보관함에 없는 카드(지난 날짜 링크 등)는 detail로 직접 불러온다
  const detail = await fetchCardNewsDetail(source).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) throw new IdeaNotFoundError(id)
    throw error
  })
  return {
    ...toCardNewsFromDetail(detail, categoryForId(detail.categoryId)),
    ...coverFor(interestForId(detail.categoryId), detail.imageUrl),
    saved: false,
  }
}

export class IdeaNotFoundError extends Error {
  constructor(id: string) {
    super(`아이디어를 찾을 수 없어요: ${id}`)
    this.name = 'IdeaNotFoundError'
  }
}

export async function saveIdea(id: string): Promise<string | undefined> {
  if (import.meta.env.VITE_ACCOUNT_DEMO === 'true') {
    await (await import('./demo')).saveIdea(id)
    return
  }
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
  if (import.meta.env.VITE_ACCOUNT_DEMO === 'true') return (await import('./demo')).unsaveIdeas(ids)
  if (ids.length === 0) return
  const bookmarkIdByIdea = new Map(
    known.filter((idea) => idea.bookmarkId).map((idea) => [idea.id, idea.bookmarkId]),
  )
  if (ids.some((id) => !bookmarkIdByIdea.get(id))) {
    for (const item of await fetchBookmarkItems()) {
      const source = {
        categoryId: item.categoryId,
        date: item.date,
        rank: item.card.aiAnalysis.rank,
      }
      bookmarkIdByIdea.set(ideaIdOf(source), item.id)
    }
  }
  const query = new URLSearchParams()
  for (const id of new Set(ids.map((id) => bookmarkIdByIdea.get(id)))) {
    if (id) query.append('ids', id)
  }
  if (query.size) await apiRequest(`/bookmarks?${query}`, { method: 'DELETE' })
}
