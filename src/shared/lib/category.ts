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

// GAME과 SHOPPING_FASHION은 현재 화면의 스포츠 / 게임, 연예 / 쇼핑 테마를 사용한다.
const themeByInterest: Record<InterestCategory, Category> = {
  DEV_AI: 'dev-ai',
  GAME: 'sports',
  SHOPPING_FASHION: 'entertainment',
  SPORTS: 'sports',
  ENTERTAINMENT: 'entertainment',
  FOOD: 'food',
}

export function categoryForInterest(interest: InterestCategory): Category {
  return themeByInterest[interest]
}

function categoryIds(): Partial<Record<InterestCategory, number>> {
  // TODO(백엔드 확인): 관심 분야 enum과 categoryId의 공식 대응표가 나오면 반영한다.
  if (import.meta.env.DEV && import.meta.env.MODE === 'mock') return { DEV_AI: 1 }
  const configured = import.meta.env.VITE_INTEREST_CATEGORY_IDS?.trim()
  if (!configured) return {}
  const ids: unknown = JSON.parse(configured)
  if (!ids || typeof ids !== 'object' || Array.isArray(ids)) {
    throw new Error('관심 분야와 categoryId를 JSON 객체로 설정해 주세요')
  }
  return ids
}

export function categoryIdForInterest(interest: InterestCategory): number {
  const id = categoryIds()[interest]
  if (id === undefined || !Number.isInteger(id) || id <= 0 || id > 2_147_483_647) {
    throw new Error(`관심 분야의 categoryId가 설정되지 않았어요: ${interest}`)
  }
  return id
}

export function categoryForId(id: number): Category {
  const ids = categoryIds()
  const interest = Object.keys(themeByInterest).find(
    (key) => ids[key as InterestCategory] === id,
  ) as InterestCategory | undefined
  return interest ? categoryForInterest(interest) : 'dev-ai'
}
