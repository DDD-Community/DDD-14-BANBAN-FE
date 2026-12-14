/** 실시간 인기 키워드 — 분야 탭 하나와 그 분야의 순위 */
export interface KeywordRanking {
  /** 탭 이름. 예: 게임 */
  field: string
  /** 1위부터. 화면에는 5위까지만 보여 준다 */
  keywords: string[]
}

/*
 * TODO(API 연결): 백엔드 명세가 나오면 실제 요청으로 바꾼다.
 * 분야 탭(게임·쇼핑/패션·스포츠·연예·음식)은 피그마 시안 그대로이고, 카드뉴스 카테고리 4종과 구성이 다르다.
 */
const rankings: KeywordRanking[] = [
  { field: '게임', keywords: ['AI 안경', 'GTA 6', '오픈소스 LLM', '숏폼 커머스', 'AI 에이전트'] },
  {
    field: '쇼핑/패션',
    keywords: ['숏폼 커머스', '빈티지 니트', '무신사 세일', '어그 부츠', '다이소 신상'],
  },
  { field: '스포츠', keywords: ['러닝크루', '하이록스', '피클볼', '야구 FA', '클라이밍'] },
  {
    field: '연예',
    keywords: ['연말시상식', '팝업스토어', '월드투어', '예능 클립', '콘서트 티켓팅'],
  },
  { field: '음식', keywords: ['두쫀쿠', '말차 디저트', '마라 떡볶이', '편의점 신상', '저당 간식'] },
]

/** 순위와 그 순위를 집계한 시각 */
export interface KeywordRankings {
  /** ISO 시각. 화면에는 '12/13 7:30 기준'처럼 보여 준다 */
  aggregatedAt: string
  rankings: KeywordRanking[]
}

export async function fetchKeywordRankings(): Promise<KeywordRankings> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  // TODO(API 연결): 서버가 내려 주는 집계 시각으로 바꾼다. 지금은 받은 시각을 쓴다
  return { aggregatedAt: new Date().toISOString(), rankings }
}
