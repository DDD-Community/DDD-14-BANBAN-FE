import { http, HttpResponse } from 'msw/http'
import type {
  BookmarksResponse,
  CardNewsDetailResponse,
  CardNewsIdea,
  CardNewsListResponse,
  PopularKeywordsResponse,
  SaveBookmarkRequest,
  TrendIdeasResponse,
  UserPreferenceResponse,
} from '@/shared/api/ideas-contract'

const trend: TrendIdeasResponse = {
  categoryId: 1,
  categoryName: '개발 / AI도구',
  date: '2026-12-01',
  cards: [
    {
      keyword: 'MCP',
      searchVolume: 2300,
      increasePercentage: 72,
      startedAt: '2026-12-01T00:00:00+09:00',
      naverInterest: [{ date: '2026-12-01', ratio: 100 }],
      aiAnalysis: {
        rank: 1,
        background: '새 MCP 서버가 매일 쏟아지면서 뭘 써야 할지 모르겠다는 글이 느는 중',
        reactions: '너무 많아서 못 고름',
        painPoints: '비교할 기준이 없어요',
        idea: 'MCP 서버 비교 보드',
        targetCustomer: '처음 MCP를 깔아보는 개발자',
        coreFeatures: ['서버 목록 자동 수집', '비교 표', '설정 복사'],
      },
      sources: [
        {
          type: 'GeekNews',
          title: 'MCP 서버 30개 써보고 정리해봤습니다',
          url: 'https://example.com/1',
        },
      ],
    },
    {
      keyword: '두쫀쿠',
      aiAnalysis: {
        rank: 2,
        background: 'SNS 인증샷이 퍼지면서 입고 당일 품절이 이어지는 중',
        idea: '두쫀쿠 재고 제보 지도',
        coreFeatures: ['재고 제보 버튼', '근처 매장 지도', '입고 알림'],
      },
    },
    {
      keyword: '러닝크루',
      aiAnalysis: {
        rank: 3,
        background: '연말 마라톤 접수가 몰리면서 같이 뛸 사람을 찾는 글이 느는 중',
        idea: '동네 러닝 크루 매칭',
        coreFeatures: ['페이스 · 시간 입력', '크루장에게 바로 참여 요청'],
      },
    },
  ],
}

/** 1위 카드만 카드뉴스 문구가 생성된 상태. 2·3위는 ideas가 비어 예전 분석 값으로 그린다 */
const cardNewsIdeas: Record<number, CardNewsIdea> = {
  1: {
    keyword: 'MCP',
    image_key: 'dev_ai_general',
    hook: '깃허브 별이 하루 만에 2천 개',
    main_text1: 'MCP 서버,',
    main_text2: '비교해주면 어때?',
    idea_name: 'MCP 서버 비교 보드',
    one_liner: '새 MCP 서버를 한눈에 비교',
    reason_text1: '새 MCP 서버가 매일 쏟아지면서',
    reason_text2: '뭘 써야 할지 모르겠다는 글이 느는 중',
    conclusion: '정리해주는 쪽이 이긴다',
    headline: '“너무 많아서 못 고름”',
    picks: [1],
    action_title: '주말에 만드는 비교 보드',
    target: '처음 MCP를 깔아보는 개발자',
    features: [
      { name: '서버 목록 자동 수집', desc: 'GITHUB에서 MCP 저장소 매일 모으기' },
      { name: '비교 표', desc: '기능 • 설치 난이도 • 별 증가' },
    ],
    weekends: 1,
  },
}

export function createMockHandlers(origin: string) {
  const api = `${origin}/api/v1`
  const key = 'banban.mock.bookmarks'
  let bookmarks: BookmarksResponse['items'] = []
  const readBookmarks = () => {
    if (typeof window === 'undefined') return bookmarks
    return JSON.parse(window.sessionStorage.getItem(key) ?? '[]') as typeof bookmarks
  }
  const writeBookmarks = (items: typeof bookmarks) => {
    bookmarks = items
    if (typeof window !== 'undefined') window.sessionStorage.setItem(key, JSON.stringify(items))
  }

  return [
    http.get(`${origin}/__mock/health`, ({ request }) => {
      if (new URL(request.url).searchParams.get('scenario') === 'error') {
        return HttpResponse.json({ error: 'MOCK_UNAVAILABLE' }, { status: 503 })
      }

      return HttpResponse.json({ status: 'ok' })
    }),
    http.get(`${api}/users/me/preferences`, () =>
      HttpResponse.json({
        interestCategory: 'DEV_AI',
        ideaType: 'PRACTICAL_TOOL',
        notificationTime: '21:00',
        pushEnabled: true,
      } satisfies UserPreferenceResponse & Record<string, unknown>),
    ),
    http.get(`${api}/trend-ideas`, async ({ request }) => {
      const id = new URL(request.url).searchParams.get('categoryId')
      if (!id || !/^[1-9]\d*$/.test(id)) {
        return HttpResponse.json({ code: 'INVALID_INPUT' }, { status: 400 })
      }
      const scenario =
        typeof window === 'undefined'
          ? null
          : window.sessionStorage.getItem('banban.mock.trend-scenario')
      if (scenario === 'error') {
        return HttpResponse.json({ code: 'MOCK_UNAVAILABLE' }, { status: 503 })
      }
      if (scenario === 'empty')
        return HttpResponse.json({ ...trend, date: null, categoryName: null, cards: [] })
      if (scenario === 'slow') await new Promise((resolve) => setTimeout(resolve, 1_600))
      return HttpResponse.json(
        id === String(trend.categoryId) ? trend : { ...trend, categoryId: Number(id), cards: [] },
      )
    }),
    http.get(`${api}/trend-ideas/card-news`, async ({ request }) => {
      const id = new URL(request.url).searchParams.get('categoryId')
      if (!id || !/^[1-9]\d*$/.test(id)) {
        return HttpResponse.json({ code: 'INVALID_INPUT' }, { status: 400 })
      }
      const scenario =
        typeof window === 'undefined'
          ? null
          : window.sessionStorage.getItem('banban.mock.trend-scenario')
      if (scenario === 'error') {
        return HttpResponse.json({ code: 'MOCK_UNAVAILABLE' }, { status: 503 })
      }
      if (scenario === 'slow') await new Promise((resolve) => setTimeout(resolve, 1_600))
      const empty = scenario === 'empty' || id !== String(trend.categoryId)
      return HttpResponse.json({
        categoryId: Number(id),
        categoryName: trend.categoryName,
        date: empty ? null : trend.date,
        cards: empty
          ? []
          : trend.cards.map(({ keyword, aiAnalysis: { rank } }) => ({
              rank,
              keyword,
              title: cardNewsIdeas[rank]?.main_text1 ?? null,
              imageKey: cardNewsIdeas[rank]?.image_key ?? null,
              hook: cardNewsIdeas[rank]?.hook ?? null,
            })),
      } satisfies CardNewsListResponse)
    }),
    http.get(`${api}/trend-ideas/card-news/detail`, ({ request }) => {
      const params = new URL(request.url).searchParams
      const card = trend.cards.find(
        ({ aiAnalysis }) => String(aiAnalysis.rank) === params.get('rank'),
      )
      if (
        !card ||
        params.get('categoryId') !== String(trend.categoryId) ||
        params.get('date') !== trend.date
      ) {
        return HttpResponse.json({ code: 'IDEA_NOT_FOUND' }, { status: 404 })
      }
      const idea = cardNewsIdeas[card.aiAnalysis.rank]
      return HttpResponse.json({
        categoryId: trend.categoryId,
        categoryName: trend.categoryName,
        date: trend.date,
        card,
        title: idea?.main_text1 ?? null,
        slides: [],
        ideas: idea ? [idea] : [],
      } satisfies CardNewsDetailResponse)
    }),
    http.get(`${api}/trend-ideas/popular-keywords`, () =>
      HttpResponse.json({
        date: trend.date,
        categories: [
          {
            categoryId: trend.categoryId,
            keywords: ['MCP', 'AI 에이전트', '오픈소스 LLM', '바이브 코딩', 'AI 안경', '로컬 LLM'],
          },
        ],
      } satisfies PopularKeywordsResponse),
    ),
    http.get(`${api}/bookmarks`, () => {
      const items = readBookmarks()
      return HttpResponse.json({ count: items.length, items } satisfies BookmarksResponse)
    }),
    http.post(`${api}/bookmarks`, async ({ request }) => {
      const input = (await request.json().catch(() => null)) as Partial<SaveBookmarkRequest> | null
      if (!input?.categoryId || !input.date || !input.rank) {
        return HttpResponse.json({ code: 'INVALID_INPUT' }, { status: 400 })
      }
      const card = trend.cards.find(({ aiAnalysis }) => aiAnalysis.rank === input.rank)
      if (!card || input.categoryId !== trend.categoryId || input.date !== trend.date) {
        return HttpResponse.json({ code: 'IDEA_NOT_FOUND' }, { status: 404 })
      }
      const items = readBookmarks()
      if (
        items.some(
          (item) =>
            item.categoryId === input.categoryId &&
            item.date === input.date &&
            item.card.aiAnalysis.rank === input.rank,
        )
      ) {
        return HttpResponse.json({ code: 'ALREADY_BOOKMARKED' }, { status: 409 })
      }

      const id = crypto.randomUUID()
      writeBookmarks([
        {
          id,
          categoryId: trend.categoryId,
          categoryName: trend.categoryName,
          date: trend.date,
          savedAt: new Date().toISOString(),
          card,
        },
        ...items,
      ])
      return HttpResponse.json({ id }, { status: 201 })
    }),
    http.delete(`${api}/bookmarks`, ({ request }) => {
      const ids = new URL(request.url).searchParams.getAll('ids')
      const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i
      if (!ids.length || ids.some((id) => !uuid.test(id))) {
        return HttpResponse.json({ code: 'INVALID_INPUT' }, { status: 400 })
      }
      writeBookmarks(readBookmarks().filter((item) => !ids.includes(item.id)))
      return new HttpResponse(null, { status: 204 })
    }),
    http.post(`${api}/auth/refresh`, async ({ request }) => {
      const body = (await request.json().catch(() => null)) as { refreshToken?: string } | null
      if (body?.refreshToken !== 'mock-refresh') {
        return HttpResponse.json({ code: 'INVALID_REFRESH_TOKEN' }, { status: 401 })
      }
      return HttpResponse.json({ accessToken: 'mock-access', refreshToken: 'mock-rotated-refresh' })
    }),
  ]
}
