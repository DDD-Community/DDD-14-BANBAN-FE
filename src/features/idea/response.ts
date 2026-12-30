import type {
  IdeaDetailResponse,
  IdeaSourceResponse,
  RecentIdeasResponse,
} from '@/shared/api/ideas-contract'
import { ideaIdOf } from './idea-id'
import type { Idea, IdeaSource, IdeaSummary } from './model'

const MAX_SOURCES = 3

const text = (value?: string | null) => value?.trim() ?? ''
/** 화면에서 #을 붙이므로, 서버가 붙여 보내도 하나만 남게 뗀다 */
const keywordOf = (value?: string | null) => text(value).replace(/^#+\s*/, '')

/** 최신 날짜부터, 같은 날은 rank 순서로 맞춘다 */
export function toRecentIdeas({ ideas }: RecentIdeasResponse): IdeaSummary[] {
  return [...ideas]
    .sort((a, b) => b.date.localeCompare(a.date) || a.rank - b.rank)
    .map((idea) => ({
      id: ideaIdOf(idea),
      date: idea.date,
      keyword: keywordOf(idea.keyword),
      name: text(idea.ideaName ?? idea.idea_name),
      description: text(idea.description),
      solution: text(idea.solution),
    }))
}

function toSource({ title, url, press, type, publishedAt }: IdeaSourceResponse): IdeaSource {
  return {
    title: text(title),
    url,
    press: text(press) || text(type),
    date: text(publishedAt).slice(0, 10),
  }
}

/** 아이디어 문구(ideas[0])가 아직 만들어지지 않았으면 undefined */
export function toIdea(detail: IdeaDetailResponse): Idea | undefined {
  const content = detail.ideas?.[0]
  if (!content) return
  const { categoryId, date, card } = detail
  const sources = card.sources ?? []
  return {
    id: ideaIdOf({ categoryId, date, rank: card.aiAnalysis.rank }),
    date,
    keyword: keywordOf(content.keyword),
    name: text(content.idea_name),
    description: text(content.description),
    solution: text(content.solution),
    hook: text(content.hook),
    happening: text(content.happening),
    pain: text(content.pain),
    features: (content.features ?? []).map(({ name, reason, desc }) => ({
      name: text(name),
      reason: text(reason ?? desc),
    })),
    // picks는 서버가 보낸 sources 전체에서의 위치(1부터)라서, 링크를 거르기 전에 먼저 고른다
    sources: (content.picks ?? [])
      .flatMap((position) => sources[position - 1] ?? [])
      .filter(({ title, url }) => text(title) && /^https?:\/\//i.test(url))
      .slice(0, MAX_SOURCES)
      .map(toSource),
  }
}
