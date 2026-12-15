import { contentRequest } from '@/features/account/public'
import type { PopularKeywordsResponse } from '@/shared/api/ideas-contract'
import { interestForId, interestLabel } from '@/shared/lib/category'

/** 인기 키워드 — 분야 탭 하나와 그 분야의 순위 */
export interface KeywordRanking {
  /** 탭 이름. 온보딩·설정의 관심 분야 이름과 같다 */
  field: string
  /** 1위부터. 화면에는 5위까지만 보여 준다 */
  keywords: string[]
}

/**
 * GET /trend-ideas/popular-keywords — 분야별 인기 키워드.
 * 관심 분야를 알 수 없는 categoryId와 키워드가 빈 분야는 탭에서 뺀다.
 */
export async function fetchKeywordRankings(): Promise<KeywordRanking[]> {
  const { categories } = await contentRequest<PopularKeywordsResponse>(
    '/trend-ideas/popular-keywords',
  )
  return categories.flatMap(({ categoryId, keywords }) => {
    const interest = interestForId(categoryId)
    return interest && keywords.length > 0 ? [{ field: interestLabel[interest], keywords }] : []
  })
}
