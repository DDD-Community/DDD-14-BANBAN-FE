import { contentRequest } from '@/features/account/public'
import type { PopularKeywordsResponse } from '@/shared/api/ideas-contract'
import { interestForId, interestLabel, type InterestCategory } from '@/shared/lib/category'

/** 인기 키워드 — 분야 탭 하나와 그 분야의 순위 */
export interface KeywordRanking {
  /** 탭 이름. 온보딩·설정의 관심 분야 이름과 같다 */
  field: string
  /** 1위부터. 화면에는 5위까지만 보여 준다 */
  keywords: string[]
}

/**
 * GET /trend-ideas/popular-keywords — 분야별 인기 키워드.
 * 탭은 키워드가 없어도 관심 분야 6개를 모두 온보딩 순서로 보여 준다(빈 분야는 안내 문구, 기획 12/17).
 * 대응표에 없는 categoryId는 버린다.
 */
export async function fetchKeywordRankings(): Promise<KeywordRanking[]> {
  const { categories } = await contentRequest<PopularKeywordsResponse>(
    '/trend-ideas/popular-keywords',
  )
  const keywordsByInterest = new Map<InterestCategory, string[]>()
  for (const { categoryId, keywords } of categories) {
    const interest = interestForId(categoryId)
    if (interest) keywordsByInterest.set(interest, keywords)
  }
  return (Object.keys(interestLabel) as InterestCategory[]).map((interest) => ({
    field: interestLabel[interest],
    keywords: keywordsByInterest.get(interest) ?? [],
  }))
}
