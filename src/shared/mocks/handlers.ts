import { http, HttpResponse } from 'msw/http'
import type { CardNewsListResponse, UserPreferenceResponse } from '@/shared/api/ideas-contract'
import { createExampleServer } from './example-server.ts'

/** 홈의 로딩·빈 결과·실패를 볼 때 sessionStorage에 넣는 값: slow | empty | error */
const SCENARIO_KEY = 'banban.mock.trend-scenario'

export function createMockHandlers(origin: string) {
  const api = `${origin}/api/v1`
  const exampleServer = createExampleServer(undefined, {
    seedNotifications: true,
    seedMyComment: true,
  })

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
    http.get(`${api}/trend-ideas/card-news/recent`, async () => {
      const scenario =
        typeof window === 'undefined' ? null : window.sessionStorage.getItem(SCENARIO_KEY)
      if (scenario === 'error') {
        return HttpResponse.json({ code: 'MOCK_UNAVAILABLE' }, { status: 503 })
      }
      if (scenario === 'empty') return HttpResponse.json({ ideas: [] })
      if (scenario === 'slow') await new Promise((resolve) => setTimeout(resolve, 1_600))
      // 평소에는 맨 아래 예시 서버가 답한다
    }),
    // 관심 분야를 바꾸면 설정·온보딩이 부르는 예전 목록. 두 화면에서 관심 분야가 빠지면 같이 지운다
    http.get(`${api}/trend-ideas/card-news`, ({ request }) =>
      HttpResponse.json({
        categoryId: Number(new URL(request.url).searchParams.get('categoryId')),
        categoryName: '',
        date: null,
        cards: [],
      } satisfies CardNewsListResponse),
    ),
    http.post(`${api}/auth/refresh`, async ({ request }) => {
      const body = (await request.json().catch(() => null)) as { refreshToken?: string } | null
      if (body?.refreshToken !== 'mock-refresh') {
        return HttpResponse.json({ code: 'INVALID_REFRESH_TOKEN' }, { status: 401 })
      }
      return HttpResponse.json({ accessToken: 'mock-access', refreshToken: 'mock-rotated-refresh' })
    }),
    http.all(`${api}/*`, async ({ request }) => {
      const { pathname, search } = new URL(request.url)
      const path = pathname.slice('/api/v1'.length) + search
      const body: unknown = await request
        .clone()
        .json()
        .catch(() => undefined)
      const reply = exampleServer(request.method, path, body)
      if (!reply) return
      return reply.body
        ? HttpResponse.json(reply.body, { status: reply.status })
        : new HttpResponse(null, { status: reply.status })
    }),
  ]
}
