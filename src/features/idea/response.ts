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

/** 순서는 서버가 준 그대로 쓴다. rank는 분야마다 1부터라서 다시 정렬하면 순서가 섞인다 */
export function toRecentIdeas({ ideas }: RecentIdeasResponse): IdeaSummary[] {
  return ideas.map((idea) => ({
    id: ideaIdOf(idea),
    date: idea.date,
    keyword: keywordOf(idea.keyword),
    name: text(idea.ideaName),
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

/**
 * 아이디어 문구(ideas[0])가 아직 만들어지지 않았으면 undefined.
 * 12/30 이전 아이디어는 새 칸이 비어 있어 같은 내용이 든 aiAnalysis로 채운다. 보관함에서 열 수 있다.
 */
export function toIdea(detail: IdeaDetailResponse): Idea | undefined {
  const content = detail.ideas[0]
  if (!content) return
  const { categoryId, date, card } = detail
  const { rank, background, painPoints, idea } = card.aiAnalysis
  const sources = card.sources ?? []
  return {
    id: ideaIdOf({ categoryId, date, rank }),
    date,
    keyword: keywordOf(content.keyword),
    name: text(content.idea_name),
    description: text(content.description),
    solution: text(content.solution) || text(idea),
    hook: text(content.hook),
    happening: text(content.happening) || text(background),
    pain: text(content.pain) || text(painPoints),
    features: (content.features ?? []).map(({ name, reason, desc }) => ({
      name: text(name),
      reason: text(reason) || text(desc),
    })),
    // picks는 서버가 보낸 sources 전체에서의 위치(1부터)라서, 링크를 거르기 전에 먼저 고른다
    sources: (content.picks ?? [])
      .flatMap((position) => sources[position - 1] ?? [])
      .filter(({ title, url }) => text(title) && /^https?:\/\//i.test(url))
      .slice(0, MAX_SOURCES)
      .map(toSource),
  }
}
