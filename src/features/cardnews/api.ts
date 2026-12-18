import { requestWithSession } from '@/features/account/public'
import { apiRequest } from '@/shared/api/client'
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
  type Category,
} from '@/shared/lib/category'
import { supportsNativeAccount } from '@/shared/platform/native-account'
import { devAiCardNews, foodCardNews, sportsCardNews } from './fixtures/cardNews'
import type { CardNews } from './model'
import { parseIdeaId, toCardNews } from './response'

export interface IdeaCard extends CardNews {
  saved: boolean
  bookmarkId?: string
}

export interface TodayIdeas {
  date: string
  interest: Category
  nextIdeaAt: string | null
  ideas: IdeaCard[]
}

type Method = 'GET' | 'POST' | 'DELETE'

/**
 * 앱에서는 로그인 화면이 저장한 세션(토큰 갱신 포함)으로 요청하고,
 * 웹 개발·MSW 환경에서는 공용 API 클라이언트로 요청한다.
 */
async function request<T = void>(
  path: string,
  { method = 'GET', body, signal }: { method?: Method; body?: unknown; signal?: AbortSignal } = {},
): Promise<T> {
  if (await supportsNativeAccount()) return requestWithSession<T>(path, method, body)
  return apiRequest<T>(path, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  })
}

function hasStatus(error: unknown, status: number) {
  return typeof error === 'object' && error !== null && 'status' in error && error.status === status
}

/** 테스트 계정 모드(ios:testflight:test)는 서버 없이 예시 카드와 기기 내 보관함을 쓴다. */
const usesDemoIdeas = () => import.meta.env.VITE_ACCOUNT_DEMO === 'true'
const demoCards = [devAiCardNews, foodCardNews, sportsCardNews]
const demoSavedIds: string[] = []

function demoIdea(card: CardNews): IdeaCard {
  return { ...card, saved: demoSavedIds.includes(card.id) }
}

function todayInSeoul(now = new Date()) {
  return new Date(now.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

export async function fetchTodayIdeas(
  getSavedIdeas: () => Promise<IdeaCard[]>,
  signal?: AbortSignal,
): Promise<TodayIdeas> {
  if (usesDemoIdeas()) {
    return {
      date: todayInSeoul(),
      interest: 'dev-ai',
      nextIdeaAt: null,
      ideas: demoCards.map(demoIdea),
    }
  }
  const { interestCategory } = await request<UserPreferenceResponse>('/users/me/preferences', {
    signal,
  })
  const categoryId = categoryIdForInterest(interestCategory)
  const interest = categoryForInterest(interestCategory)
  const response = await request<TrendIdeasResponse>(`/trend-ideas?categoryId=${categoryId}`, {
    signal,
  })
  const saved = new Map((await getSavedIdeas()).map((idea) => [idea.id, idea.bookmarkId]))

  return {
    date: response.date,
    interest,
    nextIdeaAt: null,
    ideas: response.cards.map((card) => {
      const idea = toCardNews(card, response, interest)
      const bookmarkId = saved.get(idea.id)
      return { ...idea, saved: saved.has(idea.id), bookmarkId }
    }),
  }
}

export async function fetchSavedIdeas(signal?: AbortSignal): Promise<IdeaCard[]> {
  if (usesDemoIdeas()) {
    return [...demoSavedIds]
      .reverse()
      .map((id) => demoCards.find((card) => card.id === id))
      .filter((card) => card !== undefined)
      .map(demoIdea)
  }
  const { items } = await request<BookmarksResponse>('/bookmarks', { signal })
  return items.map((item) => ({
    ...toCardNews(item.card, item, categoryForId(item.categoryId)),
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
  if (usesDemoIdeas()) {
    const card = demoCards.find((item) => item.id === id)
    if (card) return demoIdea(card)
  }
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
  if (usesDemoIdeas()) {
    if (!demoSavedIds.includes(id)) demoSavedIds.push(id)
    return
  }
  const body = parseIdeaId(id)
  if (!body) throw new IdeaNotFoundError(id)
  try {
    const bookmark = await request<SaveBookmarkResponse>('/bookmarks', { method: 'POST', body })
    return bookmark.id
  } catch (error) {
    // 이미 저장된 아이디어(409)는 저장 성공으로 본다
    if (!hasStatus(error, 409)) throw error
  }
}

export function unsaveIdea(id: string, known?: IdeaCard[]) {
  return unsaveIdeas([id], known)
}

export async function unsaveIdeas(ids: string[], known: IdeaCard[] = []): Promise<void> {
  if (ids.length === 0) return
  if (usesDemoIdeas()) {
    for (const id of ids) {
      const index = demoSavedIds.indexOf(id)
      if (index !== -1) demoSavedIds.splice(index, 1)
    }
    return
  }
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
  if (query.size) await request(`/bookmarks?${query}`, { method: 'DELETE' })
}
