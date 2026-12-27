import { describe, expect, it } from 'vitest'
import type { IdeaContent, IdeaDetailResponse } from '@/shared/api/ideas-contract'
import { ideaIdOf, parseIdeaId } from './idea-id'
import { toIdea, toRecentIdeas } from './response'

const content: IdeaContent = {
  keyword: '듄3',
  idea_name: '특별관 비교 서비스',
  description: '듄3는 영화 듄 시리즈의 세 번째 편이에요.',
  hook: '남은 자리 중 어디가 나을까?',
  happening: '특별관 좋은 자리가 금방 매진되고 있어요.',
  picks: [3, 1],
  pain: '하나씩 비교하기 번거롭죠.',
  solution: '나에게 맞는 곳을 바로 찾을 수 있어요.',
  features: [{ name: '상영관 나란히 비교', reason: '상영관을 나란히 비교해요' }],
}

const detail: IdeaDetailResponse = {
  categoryId: 4,
  date: '2026-12-27',
  card: {
    keyword: '듄3',
    aiAnalysis: { rank: 1 },
    sources: [
      { type: 'NEWS', title: '첫 글', url: 'https://example.com/1', press: 'OO일보' },
      { type: 'NEWS', title: '고르지 않은 글', url: 'https://example.com/2' },
      {
        type: '커뮤니티',
        title: '셋째 글',
        url: 'https://example.com/3',
        publishedAt: '2026-12-26T09:00:00+09:00',
      },
    ],
  },
  ideas: [content],
}

describe('아이디어 ID', () => {
  it('요청 값과 서로 바꿀 수 있다', () => {
    const source = { categoryId: 18, date: '2026-12-01', rank: 2 }
    expect(parseIdeaId(ideaIdOf(source))).toEqual(source)
  })

  it('없는 날짜와 잘못된 순위는 받지 않는다', () => {
    expect(parseIdeaId('18-2026-02-30-2')).toBeUndefined()
    expect(parseIdeaId('18-2026-12-01-0')).toBeUndefined()
    expect(parseIdeaId('mcp-board')).toBeUndefined()
  })
})

describe('toRecentIdeas', () => {
  it('순서가 섞여 와도 최신 날짜, 순위 순서로 맞춘다', () => {
    const item = {
      categoryId: 1,
      keyword: '##듄3',
      idea_name: ' 이름 ',
      description: '',
      solution: '',
    }
    const ideas = toRecentIdeas({
      ideas: [
        { ...item, date: '2026-12-26', rank: 1 },
        { ...item, date: '2026-12-27', rank: 2 },
        { ...item, date: '2026-12-27', rank: 1 },
      ],
    })

    expect(ideas.map(({ id }) => id)).toEqual([
      '1-2026-12-27-1',
      '1-2026-12-27-2',
      '1-2026-12-26-1',
    ])
    expect(ideas[0]).toMatchObject({ keyword: '듄3', name: '이름' })
  })
})

describe('toIdea', () => {
  it('참고한 글은 picks가 가리키는 글만 그 순서로 담는다', () => {
    expect(toIdea(detail)?.sources).toEqual([
      { title: '셋째 글', url: 'https://example.com/3', press: '커뮤니티', date: '2026-12-26' },
      { title: '첫 글', url: 'https://example.com/1', press: 'OO일보', date: '' },
    ])
  })

  it('없는 위치나 열 수 없는 링크는 참고한 글에서 뺀다', () => {
    const broken: IdeaDetailResponse = {
      ...detail,
      card: {
        ...detail.card,
        sources: [{ type: 'NEWS', title: '링크 오류', url: 'javascript:alert(1)' }],
      },
      ideas: [{ ...content, picks: [1, 9] }],
    }
    expect(toIdea(broken)?.sources).toEqual([])
    expect(toIdea({ ...detail, ideas: [{ ...content, picks: null }] })?.sources).toEqual([])
  })

  it('문구가 아직 없으면 아이디어로 보지 않는다', () => {
    expect(toIdea({ ...detail, ideas: [] })).toBeUndefined()
  })
})
