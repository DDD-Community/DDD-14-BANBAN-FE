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
interface CardNewsIdea {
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

/*
 * UT 이후 새 화면(홈 휠·세로 상세)이 쓰는 응답.
 */

/** GET /trend-ideas/card-news/recent — 오늘까지 최근 3일 치, 최대 15개. 최신 날짜부터 온다 */
export interface RecentIdeasResponse {
  ideas: (SaveBookmarkRequest & { keyword: string; ideaName: string; solution: string })[]
}

/** AI가 쓰는 칸. 이름은 기획서 '키값' 그대로다. null이 올 수 있는 칸은 12/30 이전 아이디어에 없던 것이다 */
export interface IdeaContent {
  /** # 없이 최대 12자 */
  keyword: string
  /** 최대 14자 */
  idea_name: string
  /** 표지의 상황 한 줄 */
  hook: string
  /** 키워드가 무엇인지 */
  description?: string | null
  /** [keyword], 무슨 일이야? */
  happening?: string | null
  /** 참고한 글. card.sources에서의 위치(1부터, 최대 3개) */
  picks?: number[] | null
  /** 그래서 뭐가 불편한데? */
  pain?: string | null
  /** 만들면 어떻게 해결되는지 한 문장 */
  solution?: string | null
  /** 뜰각이 추천하는 핵심 기능 2~3개. 예전 아이디어는 reason 대신 desc가 온다 */
  features?: { name: string; reason?: string | null; desc?: string | null }[] | null
}

export interface IdeaSourceResponse {
  /** 글이 올라온 곳. press가 없으면 이 값을 보여 준다 */
  type: string
  title: string
  url: string
  excerpt?: string | null
  /** 참고한 글 창에 나오는 언론사 이름 */
  press?: string | null
  /** 글이 나온 날 'YYYY-MM-DD'. TODO(서버): 아직 안 온다. 오기 전에는 언론사만 보여 준다 */
  publishedAt?: string | null
}

/** GET /trend-ideas/card-news/detail — 예전 카드뉴스와 같은 주소다. 새 화면은 이 값만 쓴다 */
export interface IdeaDetailResponse {
  categoryId: number
  date: string
  card: Omit<CardResponse, 'sources'> & { sources?: IdeaSourceResponse[] | null }
  /** 아직 문구를 만들지 못했으면 빈 배열 */
  ideas: IdeaContent[]
}
