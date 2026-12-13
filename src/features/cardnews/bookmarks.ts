import { requestWithSession } from '@/features/account/public'
import type { Category } from '@/shared/lib/category'
import type { IdeaCard } from './api'
import type { BookmarkSource } from './model'

interface Bookmark {
  id: string
  categoryId: number
  categoryName: string
  date: string
  card: {
    keyword: string
    searchVolume: number
    increasePercentage: number
    aiAnalysis: {
      rank: number
      background: string
      reactions: string
      painPoints: string
      idea: string
      targetCustomer: string
      coreFeatures: string[]
    }
    sources: { title: string; excerpt: string; url: string; type: string }[]
  }
}

export const usesLocalIdeas = () =>
  import.meta.env.VITE_ACCOUNT_DEMO === 'true' || import.meta.env.MODE === 'mock'

function categoryFor(name: string): Category {
  if (/sport|game|스포츠|게임/i.test(name)) return 'sports'
  if (/food|life|음식|라이프/i.test(name)) return 'food'
  if (/entertainment|shopping|fashion|연예|쇼핑|패션/i.test(name)) return 'entertainment'
  return 'dev-ai'
}

function toIdea(item: Bookmark): IdeaCard {
  const { card } = item
  const analysis = card.aiAnalysis
  return {
    id: `bookmark:${item.id}`,
    bookmarkSource: { categoryId: item.categoryId, date: item.date, rank: analysis.rank },
    category: categoryFor(item.categoryName),
    keyword: card.keyword,
    hook: analysis.background,
    title: analysis.idea,
    ideaName: analysis.idea,
    saved: true,
    whyNow: {
      metricLabel: '검색량',
      value: card.searchVolume.toLocaleString('ko-KR'),
      source: '',
      description: analysis.background,
      conclusion: analysis.painPoints,
    },
    reactions: {
      headline: analysis.reactions,
      posts: card.sources.map((source) => ({
        text: source.excerpt,
        source: source.title,
        date: item.date,
        url: source.url,
      })),
    },
    actionPlan: {
      title: analysis.idea,
      target: analysis.targetCustomer,
      steps: analysis.coreFeatures.map((title) => ({ title, description: '' })),
      estimate: '',
    },
  }
}

/** API가 정렬한 최근 저장 순서를 유지한다. 잘못된 응답은 빈 보관함으로 숨기지 않는다. */
export async function fetchBookmarks(): Promise<IdeaCard[]> {
  const response = await requestWithSession<{ count: number; items: Bookmark[] }>('/bookmarks')
  if (!response || !Array.isArray(response.items))
    throw new Error('보관함 응답을 확인하지 못했어요.')
  return response.items.map(toIdea)
}

export async function saveBookmark(source: BookmarkSource): Promise<void> {
  await requestWithSession('/bookmarks', 'POST', source)
}

export function bookmarkId(id: string): string | undefined {
  return id.startsWith('bookmark:') ? id.slice('bookmark:'.length) || undefined : undefined
}

export async function deleteBookmarks(ids: string[]): Promise<void> {
  if (ids.length === 0) return
  const params = new URLSearchParams()
  for (const id of new Set(ids)) params.append('ids', id)
  await requestWithSession(`/bookmarks?${params.toString()}`, 'DELETE')
}
