import type { Category } from '@/shared/lib/category'

/**
 * 강조가 섞일 수 있는 문장. `**`로 감싼 부분을 카테고리 테마의 강조 스타일(라임·보라·밑줄·빨강)로 보여 준다.
 * 줄바꿈은 \n 으로 넣는다.
 * @example '“너무 많아서 **못 고름**”'
 */
export type RichText = string

export interface CardNewsPost {
  text: string
  source: string
  /** 예: 11.30 */
  date: string
  url: string
}

/**
 * 카드뉴스 한 편(썸네일 + 상세 3장)에 필요한 데이터.
 * 카테고리마다 디자인 템플릿이 달라 같은 데이터를 테마별 컴포넌트가 다르게 그린다.
 */
export interface CardNews {
  id: string
  category: Category
  categoryName?: string
  /** 예: #MCP */
  keyword: string
  /** 제목 위 한 줄. 예: 깃허브 별이 하루 만에 2천 개 */
  hook: string
  title: RichText
  /** 💡 뒤에 붙는 아이디어 이름 */
  ideaName: string
  /** 표지 이미지(개발·연예·스포츠 테마). 없으면 이미지 없이 그린다 */
  coverImage?: string
  /** coverImage(서버 사진)를 못 불러올 때 대신 보여 줄 분야별 내장 사진 */
  coverFallback?: string
  whyNow: {
    metricLabel: string
    value: string
    /** 상세 검색어 카드 둘째 줄(피그마 {metric_caption}). 서버에 따로 없어 검색량으로 채운다 */
    caption?: string
    source: string
    description: RichText
    /** '= ' 뒤에 붙는 결론 */
    conclusion: string
  }
  reactions: {
    headline: RichText
    posts: CardNewsPost[]
  }
  actionPlan: {
    title: RichText
    /** 🎯 뒤에 붙는 대상 */
    target: string
    steps: { title: string; description: string }[]
    /** ⏱️ 뒤에 붙는 예상 기간 */
    estimate: string
  }
}
