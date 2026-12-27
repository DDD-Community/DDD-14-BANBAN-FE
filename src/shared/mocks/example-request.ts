import { ApiError } from '../api/client'
import { createExampleServer } from './example-server.ts'

/** 로딩 상태도 볼 수 있게 서버처럼 조금 늦게 답한다 */
const LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 300
const handle = createExampleServer()

/** 테스트 계정 빌드에서 apiRequest 대신 쓴다. 응답·오류 모양은 apiRequest와 같다 */
export async function exampleRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, LATENCY_MS))
  const body: unknown = typeof init.body === 'string' ? JSON.parse(init.body) : undefined
  const reply = handle(init.method ?? 'GET', path, body)
  if (!reply) throw new ApiError(404)
  if (reply.status >= 400) {
    const { code } = (reply.body ?? {}) as { code?: string }
    throw new ApiError(reply.status, code)
  }
  return reply.body as T
}
