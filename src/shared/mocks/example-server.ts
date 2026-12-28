import type {
  BookmarksResponse,
  IdeaDetailResponse,
  RecentIdeasResponse,
  SaveBookmarkRequest,
} from '../api/ideas-contract.ts'
import { exampleIdeas, type ExampleIdea } from './example-ideas.ts'

interface State {
  bookmarks: (SaveBookmarkRequest & { id: string; savedAt: string })[]
}

interface Reply {
  status: number
  body?: object
}

const STORAGE_KEY = 'banban.example.state'
const emptyState = (): State => ({ bookmarks: [] })

const ok = (body: object): Reply => ({ status: 200, body })
const fail = (status: number, code: string): Reply => ({ status, body: { code } })

const sameIdea = (a: SaveBookmarkRequest, b: SaveBookmarkRequest) =>
  a.categoryId === b.categoryId && a.date === b.date && a.rank === b.rank

/**
 * 서버 대신 예시 데이터로 답하는 작은 서버.
 * `pnpm dev:mock`(MSW)과 테스트 계정 빌드(VITE_ACCOUNT_DEMO)가 같이 써서, 두 곳의 동작이 같다.
 * 바뀐 값은 앱을 끌 때까지 sessionStorage에 남는다.
 */
export function createExampleServer(now = () => new Date()) {
  let memory = emptyState()
  const read = (): State => {
    if (typeof sessionStorage === 'undefined') return memory
    const saved = sessionStorage.getItem(STORAGE_KEY)
    return saved ? { ...emptyState(), ...(JSON.parse(saved) as Partial<State>) } : emptyState()
  }
  const write = (next: Partial<State>) => {
    memory = { ...read(), ...next }
    if (typeof sessionStorage !== 'undefined')
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(memory))
  }
  const findIdea = (source: SaveBookmarkRequest) =>
    exampleIdeas(now()).find((idea) => sameIdea(idea, source))

  /** 맞는 주소가 없으면 undefined. path에는 /api/v1을 붙이지 않는다 */
  return function handle(method: string, path: string, body?: unknown): Reply | undefined {
    const { pathname, searchParams } = new URL(path, 'http://example.local')

    switch (`${method} ${pathname}`) {
      case 'GET /trend-ideas/recent':
        return ok({
          ideas: exampleIdeas(now()).map(
            ({
              categoryId,
              date,
              rank,
              content: { keyword, idea_name, description, solution },
            }) => ({ categoryId, date, rank, keyword, idea_name, description, solution }),
          ),
        } satisfies RecentIdeasResponse)

      case 'GET /trend-ideas/card-news/detail': {
        const idea = findIdea({
          categoryId: Number(searchParams.get('categoryId')),
          date: searchParams.get('date') ?? '',
          rank: Number(searchParams.get('rank')),
        })
        if (!idea) return fail(404, 'IDEA_NOT_FOUND')
        return ok({
          categoryId: idea.categoryId,
          date: idea.date,
          card: toCard(idea),
          ideas: [idea.content],
        } satisfies IdeaDetailResponse)
      }

      case 'GET /bookmarks': {
        const items = read().bookmarks.flatMap(({ id, savedAt, ...source }) => {
          const idea = findIdea(source)
          return idea ? [{ id, savedAt, ...source, categoryName: '', card: toCard(idea) }] : []
        })
        return ok({ count: items.length, items } satisfies BookmarksResponse)
      }

      case 'POST /bookmarks': {
        const { categoryId, date, rank } = (body ?? {}) as Partial<SaveBookmarkRequest>
        if (!categoryId || !date || !rank) return fail(400, 'INVALID_INPUT')
        const source = { categoryId, date, rank }
        if (!findIdea(source)) return fail(404, 'IDEA_NOT_FOUND')
        const { bookmarks } = read()
        if (bookmarks.some((bookmark) => sameIdea(bookmark, source)))
          return fail(409, 'ALREADY_BOOKMARKED')
        const id = crypto.randomUUID()
        write({ bookmarks: [{ ...source, id, savedAt: now().toISOString() }, ...bookmarks] })
        return { status: 201, body: { id } }
      }

      case 'DELETE /bookmarks': {
        const ids = searchParams.getAll('ids')
        if (ids.length === 0) return fail(400, 'INVALID_INPUT')
        write({ bookmarks: read().bookmarks.filter(({ id }) => !ids.includes(id)) })
        return { status: 204 }
      }
    }
  }
}

/** 지금 서버가 주는 카드 모양. 보관함은 아직 이 값(키워드·아이디어 이름)으로 그린다 */
function toCard({ rank, content, sources }: ExampleIdea): IdeaDetailResponse['card'] {
  return {
    keyword: content.keyword,
    aiAnalysis: {
      rank,
      idea: content.idea_name,
      background: content.happening,
      painPoints: content.pain,
      coreFeatures: content.features.map(({ name }) => name),
    },
    sources,
  }
}
