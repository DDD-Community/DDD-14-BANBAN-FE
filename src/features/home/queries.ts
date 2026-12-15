import { queryOptions } from '@tanstack/react-query'
import { fetchKeywordRankings } from './api'

const keywordKeys = {
  rankings: () => ['keywords', 'rankings'] as const,
}

export function keywordRankingsQueryOptions() {
  return queryOptions({
    queryKey: keywordKeys.rankings(),
    queryFn: fetchKeywordRankings,
    // 홈에 들어올 때마다 새로 받는다
    staleTime: 0,
  })
}
