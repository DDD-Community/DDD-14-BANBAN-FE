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

/*
 * UT 이후 새 화면(홈 휠·세로 상세)이 쓰는 응답.
 * TODO(서버 명세): 아직 서버에 없어 기획서 '키값' 표와 지금 상세 응답 모양을 합쳐 가정했다.
 * 명세가 나오면 이 아래 타입과 features/idea의 경로·변환만 맞추면 된다. 화면은 바꾸지 않는다.
 */

/** AI가 쓰는 칸. 이름은 기획서 '키값' 그대로다 */
export interface IdeaContent {
  /** # 없이 최대 12자 */
  keyword: string
  /** 최대 14자 */
  idea_name: string
  /** 키워드가 무엇인지 */
  description: string
  /** 표지의 상황 한 줄 */
  hook: string
  /** [keyword], 무슨 일이야? */
  happening: string
  /** 참고한 글. card.sources에서의 위치(1부터, 최대 3개) */
  picks?: number[] | null
  /** 그래서 뭐가 불편한데? */
  pain: string
  /** 만들면 어떻게 해결되는지 한 문장 */
  solution: string
  /** 뜰각이 추천하는 핵심 기능 2~3개 */
  features: { name: string; reason: string }[]
}

export interface IdeaSourceResponse {
  /** 글이 올라온 곳. press가 없으면 이 값을 보여 준다 */
  type: string
  title: string
  url: string
  excerpt?: string | null
  /** 참고한 글 창에 나오는 언론사 이름 */
  press?: string | null
  /** 글이 나온 날 'YYYY-MM-DD' */
  publishedAt?: string | null
}

/** 최근 3일 치 아이디어. 최신 날짜부터, 같은 날은 rank 순서 */
export interface RecentIdeasResponse {
  ideas: (SaveBookmarkRequest &
    Pick<IdeaContent, 'keyword' | 'idea_name' | 'description' | 'solution'>)[]
}

/** 지금 card-news/detail 응답에서 ideas의 칸만 새 키값으로 바뀐 모양 */
export interface IdeaDetailResponse {
  categoryId: number
  date: string
  card: Omit<CardResponse, 'sources'> & { sources?: IdeaSourceResponse[] | null }
  /** 아직 문구를 만들지 못했으면 빈 배열 */
  ideas: IdeaContent[]
}
