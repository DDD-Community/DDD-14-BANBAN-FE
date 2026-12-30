import { contentRequest as apiRequest } from '@/features/account/public'
import { ideaIdOf } from '@/features/idea'
import type {
  BookmarksResponse,
  CardNewsDetailResponse,
  CardNewsListResponse,
  SaveBookmarkRequest,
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
import { toCardNews, toCardNewsFromDetail } from './response'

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

export async function unsaveIdeas(ids: string[], known: IdeaCard[] = []): Promise<void> {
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
