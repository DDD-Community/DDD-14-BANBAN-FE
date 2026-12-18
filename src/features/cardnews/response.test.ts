import { expect, it } from 'vitest'
import type { CardNewsDetailResponse, CardResponse } from '@/shared/api/ideas-contract'
import { parseIdeaId, toCardNews, toCardNewsFromDetail } from './response'

const card: CardResponse = {
  keyword: 'MCP',
  searchVolume: 2350,
  increasePercentage: 33,
  aiAnalysis: {
    rank: 2,
    background: '새 서버가 매일 나온다',
    reactions: '비교가 어렵다',
    painPoints: '검색 비용',
    idea: 'MCP 서버 비교 보드',
    targetCustomer: '개발자',
    coreFeatures: ['비교 표'],
  },
  sources: [
    { type: 'GeekNews', title: '관련 글', excerpt: '사용 후기', url: 'https://example.com/post' },
    { type: 'Unknown', title: '링크 오류', url: 'javascript:example' },
  ],
}

it('카드의 식별자와 실제 응답 내용을 화면 모델에 연결한다', () => {
  const result = toCardNews(
    card,
    { categoryId: 18, date: '2026-12-01', categoryName: 'Technology' },
    'dev-ai',
  )

  expect(parseIdeaId(result.id)).toEqual({ categoryId: 18, date: '2026-12-01', rank: 2 })
  expect(result).toMatchObject({
    keyword: '#MCP',
    categoryName: 'Technology',
    title: 'MCP 서버 비교 보드',
    ideaName: 'MCP 서버 비교 보드',
    hook: '',
    whyNow: {
      metricLabel: '관심도',
      value: '+33%',
      description: '새 서버가 매일 나온다',
      conclusion: '검색 비용',
    },
    reactions: {
      headline: '비교가 어렵다',
      posts: [{ text: '사용 후기', source: 'GeekNews', date: '', url: 'https://example.com/post' }],
    },
    actionPlan: { target: '개발자', steps: [{ title: '비교 표', description: '' }], estimate: '' },
  })
  expect(result.coverImage).toBeUndefined()
})

it('존재하지 않는 날짜와 부적합한 순위를 식별자로 받지 않는다', () => {
  expect(parseIdeaId('18-2026-02-30-2')).toBeUndefined()
  expect(parseIdeaId('18-2026-12-01-0')).toBeUndefined()
  expect(parseIdeaId('mcp-board')).toBeUndefined()
})

it('분석과 출처의 표시 필드가 비어 있으면 키워드를 제목으로 표시한다', () => {
  const result = toCardNews(
    { keyword: 'MCP', aiAnalysis: { rank: 1 } },
    {
      categoryId: 18,
      date: '2026-12-01',
      categoryName: 'Technology',
    },
    'dev-ai',
  )
  expect(result.title).toBe('MCP')
  expect(result.reactions.posts).toEqual([])
  expect(result.whyNow.value).toBe('')
  expect(result.actionPlan.steps).toEqual([])
})

const detail = (ideas: CardNewsDetailResponse['ideas']): CardNewsDetailResponse => ({
  categoryId: 18,
  categoryName: '개발 / AI도구',
  date: '2026-12-01',
  card: {
    ...card,
    sources: [
      { type: 'GeekNews', title: '첫 글', excerpt: '첫 반응', url: 'https://example.com/1' },
      { type: 'Blog', title: '둘째 글', url: 'https://example.com/2' },
    ],
  },
  ideas,
})

it('카드뉴스 문구가 있으면 그 값으로 표지·상세를 채우고 picks 위치의 글만 반응으로 쓴다', () => {
  const result = toCardNewsFromDetail(
    detail([
      {
        hook: '깃허브 별이 하루 만에 2천 개',
        main_text1: 'MCP 서버,',
        main_text2: '비교해주면 어때?',
        idea_name: 'MCP 비교 보드',
        reason_text1: '새 서버가',
        reason_text2: '매일 쏟아지는 중',
        conclusion: '정리해주는 쪽이 이긴다',
        headline: '너무 많아서 못 고름',
        picks: [2],
        action_title: '주말에 만드는 비교 보드',
        target: '처음 써보는 개발자',
        features: [{ name: '비교 표', desc: '기능별로 비교' }],
        weekends: 2,
      },
    ]),
    'dev-ai',
  )

  expect(result).toMatchObject({
    id: '18-2026-12-01-2',
    hook: '깃허브 별이 하루 만에 2천 개',
    title: 'MCP 서버,\n비교해주면 어때?',
    ideaName: 'MCP 비교 보드',
    whyNow: { description: '새 서버가\n매일 쏟아지는 중', conclusion: '정리해주는 쪽이 이긴다' },
    reactions: { headline: '너무 많아서 못 고름', posts: [{ text: '둘째 글', source: 'Blog' }] },
    actionPlan: {
      title: '주말에 만드는 비교 보드',
      steps: [{ title: '비교 표', description: '기능별로 비교' }],
      estimate: '혼자 주말 2번이면 첫 버전 (예상)',
    },
  })
})

it('카드뉴스 문구가 아직 없으면 예전 분석 값으로 그린다', () => {
  expect(toCardNewsFromDetail(detail([]), 'dev-ai')).toMatchObject({
    hook: '',
    title: 'MCP 서버 비교 보드',
    reactions: { headline: '비교가 어렵다' },
  })
})

it('관심도는 증감률을 +N%로 보여 주고, 증감률이 없으면 검색량을 검색 관심도로 보여 준다', () => {
  const meta = { categoryId: 18, date: '2026-12-01', categoryName: 'Technology' }
  const metric = (searchVolume: number | null, increasePercentage: number | null) => {
    const { whyNow } = toCardNews({ ...card, searchVolume, increasePercentage }, meta, 'dev-ai')
    return { metricLabel: whyNow.metricLabel, value: whyNow.value }
  }

  expect(metric(2350, 2000)).toEqual({ metricLabel: '관심도', value: '+2,000%' })
  expect(metric(null, -12)).toEqual({ metricLabel: '관심도', value: '-12%' })
  expect(metric(2350, null)).toEqual({ metricLabel: '검색 관심도', value: '2,350' })
  expect(metric(null, null)).toEqual({ metricLabel: '', value: '' })
})

it('picks 위치는 링크를 거르기 전 sources 기준으로 센다', () => {
  const result = toCardNewsFromDetail(
    {
      ...detail([{ headline: '반응', picks: [2, 3] }]),
      card: {
        ...card,
        sources: [
          { type: 'Unknown', title: '링크 오류', url: 'javascript:example' },
          { type: 'GeekNews', title: '둘째 글', url: 'https://example.com/2' },
          { type: 'Blog', title: '셋째 글', url: 'https://example.com/3' },
        ],
      },
    },
    'dev-ai',
  )

  expect(result.reactions.posts.map((post) => post.text)).toEqual(['둘째 글', '셋째 글'])
})
