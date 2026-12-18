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

/** GET /trend-ideas/card-news — 오늘 카드뉴스 목록(표지에 쓰는 값만) */
export interface CardNewsListResponse {
  categoryId: number
  categoryName: string
  date: string | null
  cards: {
    rank: number
    keyword: string
    title?: string | null
    imageKey?: string | null
    /** 분야 사진 구글 드라이브 '보기' 링크 */
    imageUrl?: string | null
    hook?: string | null
  }[]
}

/** 카드뉴스 문구. 아직 생성되지 않은 카드는 ideas가 빈 배열로 온다 */
export interface CardNewsIdea {
  keyword?: string | null
  image_key?: string | null
  hook?: string | null
  main_text1?: string | null
  main_text2?: string | null
  idea_name?: string | null
  one_liner?: string | null
  reason_text1?: string | null
  reason_text2?: string | null
  conclusion?: string | null
  headline?: string | null
  /** sources에서 '사람들 반응'에 보여 줄 글의 위치(1부터, 최대 3개) */
  picks?: number[] | null
  action_title?: string | null
  target?: string | null
  features?: { name: string; desc?: string | null }[] | null
  weekends?: number | null
}

/** GET /trend-ideas/card-news/detail — 카드 하나의 카드뉴스 */
export interface CardNewsDetailResponse {
  categoryId: number
  categoryName: string
  date: string
  card: CardResponse
  title?: string | null
  /** 카드 사진 구글 드라이브 '보기' 링크(12/18 추가). 지금은 분야마다 한 장이다 */
  imageUrl?: string | null
  slides?: { heading: string; body: string }[] | null
  ideas?: CardNewsIdea[] | null
}

/** GET /trend-ideas/popular-keywords — 분야별 인기 키워드(1위부터) */
export interface PopularKeywordsResponse {
  date: string
  categories: { categoryId: number; keywords: string[] }[]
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
  /** 설정에서 고른 받는 시간 'HH:MM'(한국 시간) */
  notificationTime?: string | null
}
