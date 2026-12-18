import type {
  CardResponse,
  SaveBookmarkRequest,
  TrendIdeasResponse,
} from '@/shared/api/ideas-contract'
import type { Category } from '@/shared/lib/category'
import type { CardNews } from './model'

export function parseIdeaId(id: string): SaveBookmarkRequest | undefined {
  const match = /^([1-9]\d*)-(\d{4}-\d{2}-\d{2})-([1-9]\d*)$/.exec(id)
  const date = match?.[2]
  if (!date) return
  const categoryId = Number(match[1])
  const rank = Number(match[3])
  const day = new Date(`${date}T00:00:00Z`)
  if (
    categoryId > 2_147_483_647 ||
    rank > 2_147_483_647 ||
    Number.isNaN(day.getTime()) ||
    day.toISOString().slice(0, 10) !== date
  )
    return
  return { categoryId, date, rank }
}

export function toCardNews(
  card: CardResponse,
  {
    categoryId,
    date,
    categoryName,
  }: Pick<TrendIdeasResponse, 'categoryId' | 'date' | 'categoryName'>,
  category: Category,
): CardNews {
  const { aiAnalysis, keyword, searchVolume, increasePercentage } = card
  const idea = aiAnalysis.idea?.trim() || keyword
  const posts = (card.sources ?? [])
    .filter(({ url }) => /^https?:\/\//i.test(url))
    .map(({ title, excerpt, type, url }) => ({
      text: excerpt?.trim() || title,
      source: type,
      date: '',
      url,
    }))
  const hasVolume = searchVolume != null
  return {
    id: `${categoryId}-${date}-${aiAnalysis.rank}`,
    category,
    categoryName,
    keyword: `#${keyword.replace(/^#+/, '')}`,
    hook: '',
    title: idea,
    ideaName: idea,
    whyNow: {
      metricLabel: hasVolume ? '검색량' : increasePercentage != null ? '검색량 증가율' : '',
      value: hasVolume
        ? searchVolume.toLocaleString('ko-KR')
        : increasePercentage != null
          ? `${increasePercentage}%`
          : '',
      source: [...new Set(posts.map((post) => post.source).filter(Boolean))].join(' · '),
      description: aiAnalysis.background ?? '',
      conclusion: aiAnalysis.painPoints ?? '',
    },
    reactions: { headline: aiAnalysis.reactions ?? '', posts },
    actionPlan: {
      title: idea,
      target: aiAnalysis.targetCustomer ?? '',
      steps: (aiAnalysis.coreFeatures ?? []).map((title) => ({ title, description: '' })),
      estimate: '',
    },
  }
}
