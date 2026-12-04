import { http, HttpResponse } from 'msw/http'

export function createMockHandlers(origin: string) {
  return [
    http.get(`${origin}/__mock/health`, ({ request }) => {
      if (new URL(request.url).searchParams.get('scenario') === 'error') {
        return HttpResponse.json({ error: 'MOCK_UNAVAILABLE' }, { status: 503 })
      }

      return HttpResponse.json({ status: 'ok' })
    }),
  ]
}
