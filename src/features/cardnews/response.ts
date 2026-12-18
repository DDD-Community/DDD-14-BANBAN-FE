import type {
  CardNewsDetailResponse,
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

/** 카드 하나를 가리키는 화면 ID. 저장 요청 값(categoryId·date·rank)을 그대로 이어 붙인다 */
export function ideaIdOf({ categoryId, date, rank }: SaveBookmarkRequest) {
  return `${categoryId}-${date}-${rank}`
}

/**
 * 지금 뜨는 이유의 지표. 검수(12/16)에서 관심도를 +N%로 보여 달라고 해서 증감률을 먼저 쓴다.
 * 증감률이 없을 때만 검색량 값을 보여 준다. 이름은 디자인 요청(12/18)대로 '검색 관심도'로 통일한다.
 */
function interestMetric(
  searchVolume: number | null | undefined,
  increasePercentage: number | null | undefined,
): { metricLabel: string; value: string } {
  if (increasePercentage != null) {
    const sign = increasePercentage > 0 ? '+' : ''
    return { metricLabel: '관심도', value: `${sign}${increasePercentage.toLocaleString('ko-KR')}%` }
  }
  if (searchVolume != null)
    return { metricLabel: '검색 관심도', value: searchVolume.toLocaleString('ko-KR') }
  return { metricLabel: '', value: '' }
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
  return {
    id: ideaIdOf({ categoryId, date, rank: aiAnalysis.rank }),
    category,
    categoryName,
    keyword: `#${keyword.replace(/^#+/, '')}`,
    hook: '',
    title: idea,
    ideaName: idea,
    whyNow: {
      ...interestMetric(searchVolume, increasePercentage),
      caption: searchVolume != null ? `검색 관심도 ${searchVolume.toLocaleString('ko-KR')}` : '',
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

const text = (value?: string | null) => value?.trim() ?? ''
const lines = (...values: (string | null | undefined)[]) =>
  values.map(text).filter(Boolean).join('\n')

/**
 * card-news detail 응답을 화면 모델로 바꾼다.
 * 카드뉴스 문구(ideas[0])가 아직 없으면 예전 분석 값(toCardNews)을 그대로 쓴다.
 */
export function toCardNewsFromDetail(detail: CardNewsDetailResponse, category: Category): CardNews {
  const base = toCardNews(detail.card, detail, category)
  const idea = detail.ideas?.[0]
  if (!idea) return base

  // picks는 서버가 보낸 sources 전체에서의 위치(1부터)라서, 링크를 거르기 전에 먼저 고른다
  const sources = detail.card.sources ?? []
  const picked = (idea.picks ?? []).flatMap((position) => {
    const source = sources[position - 1]
    return source && /^https?:\/\//i.test(source.url) ? [source] : []
  })
  const ideaName = text(idea.idea_name) || base.ideaName
  const steps = (idea.features ?? [])
    .filter(({ name }) => text(name))
    .map(({ name, desc }) => ({ title: text(name), description: text(desc) }))

  return {
    ...base,
    keyword: idea.keyword ? `#${text(idea.keyword).replace(/^#+/, '')}` : base.keyword,
    hook: text(idea.hook),
    title: lines(idea.main_text1, idea.main_text2) || base.title,
    ideaName,
    whyNow: {
      ...base.whyNow,
      description: lines(idea.reason_text1, idea.reason_text2) || base.whyNow.description,
      conclusion: text(idea.conclusion) || base.whyNow.conclusion,
    },
    reactions: {
      headline: text(idea.headline) || base.reactions.headline,
      posts: picked.length
        ? picked.map(({ title, excerpt, type, url }) => ({
            text: excerpt?.trim() || title,
            source: type,
            date: '',
            url,
          }))
        : base.reactions.posts,
    },
    actionPlan: {
      title: text(idea.action_title) || base.actionPlan.title,
      target: text(idea.target) || base.actionPlan.target,
      steps: steps.length ? steps : base.actionPlan.steps,
      estimate: idea.weekends ? `혼자 주말 ${idea.weekends}번이면 첫 버전 (예상)` : '',
    },
  }
}
