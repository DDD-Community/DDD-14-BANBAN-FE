import type { IdeaCard } from '@/features/cardnews'
import geekNews from '../assets/source-geeknews.webp'
import gitHub from '../assets/source-github.webp'
import type { IdeaDetail } from '../model'
import type { Source } from '../components/SourceChip'

/** 카드뉴스 문장의 강조 표시(**)와 줄바꿈을 펼쳐보기용 한 줄 문장으로 바꾼다 */
function plain(text: string) {
  return text.replaceAll('**', '').replaceAll('\n', ' ')
}

const sourceLogos: Record<string, string> = { GitHub: gitHub, GeekNews: geekNews }

/**
 * 넘겨보기(카드뉴스) 데이터로 펼쳐보기 화면을 그린다.
 * 출처 로고는 화면 자산에서 찾아 쓰고 관련 글은 현재 응답에 포함된 것만 보여 준다.
 */
export function fromIdeaCard(idea: IdeaCard): IdeaDetail {
  const sourceNames = new Set(idea.reactions.posts.map((post) => post.source))
  if (/github/i.test(idea.whyNow.source)) sourceNames.add('GitHub')
  const sources: Source[] = [...sourceNames]
    .filter((name) => name in sourceLogos)
    .map((name) => ({ name, logo: sourceLogos[name] ?? '' }))

  return {
    category: idea.category,
    coverImage: idea.coverImage,
    coverFallback: idea.coverFallback,
    categoryName: idea.categoryName,
    keyword: idea.keyword,
    hook: idea.hook,
    title: plain(idea.title),
    ideaName: idea.ideaName,
    summary: plain(idea.whyNow.description),
    sources,
    sourceSummary: idea.whyNow.source,
    // 디자인 QA(12/18): 검색어 카드는 '검색어/키워드'와 지표 설명만, 오른쪽 수치는 뺀다
    keywordCard: {
      prefix: '검색어/',
      name: idea.keyword.replace(/^#/, ''),
      meta: idea.whyNow.caption || idea.whyNow.source,
    },
    whyNow: {
      stats: [
        {
          label: idea.whyNow.metricLabel === '관심도' ? '검색 관심도' : idea.whyNow.metricLabel,
          value: idea.whyNow.value,
          icon: 'lightning',
        },
        { label: '관련 글', value: `${idea.reactions.posts.length}건`, icon: 'folder' },
      ],
      insight: { title: idea.whyNow.conclusion, description: plain(idea.whyNow.description) },
    },
    reactions: {
      headline: plain(idea.reactions.headline),
      posts: idea.reactions.posts.map(({ text, source, url }) => ({ text, source, url })),
      moreCount: 0,
    },
    howToBuild: {
      title: plain(idea.actionPlan.title),
      target: idea.actionPlan.target,
      steps: idea.actionPlan.steps,
    },
  }
}
