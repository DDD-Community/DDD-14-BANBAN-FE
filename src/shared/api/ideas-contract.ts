import type { InterestCategory } from '@/shared/lib/category'

export interface CardResponse {
  keyword: string
  searchVolume?: number | null
  increasePercentage?: number | null
  startedAt?: string | null
  naverInterest?: { date: string; ratio: number }[] | null
  aiAnalysis: {
    rank: number
    background?: string | null
    reactions?: string | null
    painPoints?: string | null
    idea?: string | null
    targetCustomer?: string | null
    coreFeatures?: string[] | null
  }
  sources?: { type: string; title: string; excerpt?: string | null; url: string }[] | null
}

export interface SaveBookmarkRequest {
  categoryId: number
  date: string
  rank: number
}

export interface TrendIdeasResponse {
  categoryId: number
  categoryName: string
  date: string
  cards: CardResponse[]
}

export interface BookmarksResponse {
  count: number
  items: {
    id: string
    savedAt: string
    categoryId: number
    categoryName: string
    date: string
    card: CardResponse
  }[]
}

export interface SaveBookmarkResponse {
  id: string
}

export interface UserPreferenceResponse {
  interestCategory: InterestCategory
}
