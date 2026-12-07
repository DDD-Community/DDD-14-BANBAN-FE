import { queryOptions } from '@tanstack/react-query'
import { fetchKeywordRankings } from './api'

export const keywordKeys = {
  rankings: () => ['keywords', 'rankings'] as const,
}

export function keywordRankingsQueryOptions() {
  return queryOptions({
    queryKey: keywordKeys.rankings(),
    queryFn: fetchKeywordRankings,
    // '실시간' 순위라 홈에 머무는 동안 1분마다 새로 받는다
    refetchInterval: 60_000,
  })
}
