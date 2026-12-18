/** 아이디어 카테고리. 카드뉴스 테마·인사이트 카드 색이 카테고리마다 다르다. */
export type Category = 'dev-ai' | 'sports' | 'food' | 'entertainment'

export const categoryLabel: Record<Category, string> = {
  'dev-ai': '개발 / AI도구',
  sports: '스포츠 / 게임',
  food: '음식 / 라이프',
  entertainment: '연예 / 쇼핑',
}

export type InterestCategory =
  'DEV_AI' | 'GAME' | 'SHOPPING_FASHION' | 'SPORTS' | 'ENTERTAINMENT' | 'FOOD'

/** 관심 분야 이름. 온보딩·설정의 분야 이름과 같다. */
export const interestLabel: Record<InterestCategory, string> = {
  DEV_AI: '개발 · AI 도구',
  GAME: '게임',
  SHOPPING_FASHION: '쇼핑 · 패션',
  SPORTS: '스포츠',
  ENTERTAINMENT: '연예',
  FOOD: '음식',
}

// 피그마 확정 디자인(카드뉴스 '01. 개발•AI, 게임', '연예, 쇼핑패션 썸네일')대로
// GAME은 개발·AI 테마, SHOPPING_FASHION은 연예 테마를 쓴다.
const themeByInterest: Record<InterestCategory, Category> = {
  DEV_AI: 'dev-ai',
  GAME: 'dev-ai',
  SHOPPING_FASHION: 'entertainment',
  SPORTS: 'sports',
  ENTERTAINMENT: 'entertainment',
  FOOD: 'food',
}

export function categoryForInterest(interest: InterestCategory): Category {
  return themeByInterest[interest]
}

const defaultIds = {
  DEV_AI: 18,
  GAME: 6,
  SHOPPING_FASHION: 2,
  SPORTS: 17,
  ENTERTAINMENT: 4,
  FOOD: 5,
}
function categoryIds(): Partial<Record<InterestCategory, number>> {
  // 백엔드가 저장하는 SerpApi Trending Now 카테고리 ID. 쇼핑·패션은 2(뷰티·패션), 영빈님 확인(12/16).
  if (import.meta.env.DEV && import.meta.env.MODE === 'mock') return { ...defaultIds, DEV_AI: 1 }
  const configured = import.meta.env.VITE_INTEREST_CATEGORY_IDS?.trim()
  if (!configured) return defaultIds
  const ids: unknown = JSON.parse(configured)
  if (!ids || typeof ids !== 'object' || Array.isArray(ids)) {
    throw new Error('관심 분야와 categoryId를 JSON 객체로 설정해 주세요')
  }
  return { ...defaultIds, ...ids }
}

export function categoryIdForInterest(interest: InterestCategory): number {
  const id = categoryIds()[interest]
  if (id === undefined || !Number.isInteger(id) || id <= 0 || id > 2_147_483_647) {
    throw new Error(`관심 분야의 categoryId가 설정되지 않았어요: ${interest}`)
  }
  return id
}

/** categoryId로 관심 분야를 찾는다. 대응표에 없으면 undefined */
export function interestForId(id: number): InterestCategory | undefined {
  const ids = categoryIds()
  return (Object.keys(themeByInterest) as InterestCategory[]).find((key) => ids[key] === id)
}

export function categoryForId(id: number): Category {
  const interest = interestForId(id)
  return interest ? categoryForInterest(interest) : 'dev-ai'
}
