import type {
  CommentResponse,
  CommentsResponse,
  ReactionsResponse,
} from '../api/community-contract.ts'
import type {
  BookmarksResponse,
  IdeaDetailResponse,
  RecentIdeasResponse,
  SaveBookmarkRequest,
} from '../api/ideas-contract.ts'
import { exampleComments } from './example-comments.ts'
import { exampleIdeas, type ExampleIdea } from './example-ideas.ts'

interface State {
  bookmarks: (SaveBookmarkRequest & { id: string; savedAt: string })[]
  /** 내가 누른 하트. `아이디어 ID:USER|BUILDER` 또는 댓글 ID */
  hearts: string[]
  /** 내가 쓴 댓글과 답글(parentId가 있으면 답글). 최신이 앞 */
  written: { id: string; ideaId: string; parentId?: string; content: string }[]
  deleted: string[]
  /** 차단한 사람 ID */
  blocked: string[]
}

interface Reply {
  status: number
  body?: object
}

const STORAGE_KEY = 'banban.example.state'
const emptyState = (): State => ({
  bookmarks: [],
  hearts: [],
  written: [],
  deleted: [],
  blocked: [],
})
/** 하트를 누른 다른 사람 수 */
const OTHERS_HEARTS = { USER: 12, BUILDER: 11 }
const COMMENTS_PER_PAGE = 10
const MAX_COMMENT_LENGTH = 200
/** 예시 서버에서 나의 닉네임. 처음에는 서버가 무작위로 정해 준다 */
const MY_NICKNAME = '멋쟁이 강아지'

const ok = (body: object, status = 200): Reply => ({ status, body })
const done: Reply = { status: 204 }
const fail = (status: number, code: string): Reply => ({ status, body: { code } })

const sameIdea = (a: SaveBookmarkRequest, b: SaveBookmarkRequest) =>
  a.categoryId === b.categoryId && a.date === b.date && a.rank === b.rank

/** 켜고 끄는 값. on이면 넣고 아니면 뺀다 */
const toggled = (list: string[], value: string, on: boolean) => [
  ...list.filter((item) => item !== value),
  ...(on ? [value] : []),
]

function contentOf(body: unknown) {
  const { content } = (body ?? {}) as { content?: unknown }
  if (typeof content !== 'string' || !content.trim() || content.length > MAX_COMMENT_LENGTH) return
  return content.trim()
}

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

  /** 지우거나 차단하지 않은 댓글인지 */
  const isVisible = ({ id, author }: CommentResponse) => {
    const { deleted, blocked } = read()
    return !deleted.includes(id) && !blocked.includes(author.id)
  }

  /** 내가 쓴 글과 하트를 반영한 댓글. 최신이 앞, 답글은 달린 순서. 숨길 댓글도 들어 있다 */
  const commentsOf = (ideaId: string): CommentResponse[] => {
    const { hearts, written } = read()
    const mine = written
      .filter((item) => item.ideaId === ideaId)
      .map(({ id, parentId, content }) => ({
        parentId,
        comment: {
          id,
          author: { id: 'me', nickname: MY_NICKNAME },
          mine: true,
          content,
          likeCount: 0,
          liked: false,
          replies: [],
        } satisfies CommentResponse,
      }))
    const withHeart = (comment: CommentResponse): CommentResponse => {
      const liked = hearts.includes(comment.id)
      return { ...comment, liked, likeCount: comment.likeCount + (liked ? 1 : 0) }
    }

    return [
      ...mine.filter(({ parentId }) => !parentId).map(({ comment }) => comment),
      ...exampleComments(ideaId),
    ].map((comment) => ({
      ...withHeart(comment),
      replies: [
        ...comment.replies,
        ...mine
          .filter(({ parentId }) => parentId === comment.id)
          .map((item) => item.comment)
          .reverse(),
      ]
        .filter(isVisible)
        .map(withHeart),
    }))
  }

  const addComment = (ideaId: string, body: unknown, parentId?: string): Reply => {
    const content = contentOf(body)
    if (!content) return fail(400, 'INVALID_INPUT')
    const id = crypto.randomUUID()
    write({ written: [{ id, ideaId, parentId, content }, ...read().written] })
    const comment = commentsOf(ideaId)
      .flatMap((item) => [item, ...item.replies])
      .find((item) => item.id === id)
    return comment ? ok(comment, 201) : fail(404, 'COMMENT_NOT_FOUND')
  }

  /** 예시 댓글 ID는 `아이디어 ID:번호`이고, 내가 쓴 댓글은 written에서 찾는다 */
  const ideaIdOfComment = (commentId: string) =>
    read().written.find(({ id }) => id === commentId)?.ideaId ?? commentId.split(':')[0]!

  type Handler = (request: { params: string[]; query: URLSearchParams; body: unknown }) => Reply
  const routes: [method: string, pattern: RegExp, handler: Handler][] = [
    [
      'GET',
      /^\/trend-ideas\/recent$/,
      () =>
        ok({
          ideas: exampleIdeas(now()).map(({ categoryId, date, rank, content }) => ({
            categoryId,
            date,
            rank,
            keyword: content.keyword,
            idea_name: content.idea_name,
            description: content.description,
            solution: content.solution,
          })),
        } satisfies RecentIdeasResponse),
    ],
    [
      'GET',
      /^\/trend-ideas\/card-news\/detail$/,
      ({ query }) => {
        const idea = findIdea({
          categoryId: Number(query.get('categoryId')),
          date: query.get('date') ?? '',
          rank: Number(query.get('rank')),
        })
        if (!idea) return fail(404, 'IDEA_NOT_FOUND')
        return ok({
          categoryId: idea.categoryId,
          date: idea.date,
          card: toCard(idea),
          ideas: [idea.content],
        } satisfies IdeaDetailResponse)
      },
    ],
    [
      'GET',
      /^\/bookmarks$/,
      () => {
        const items = read().bookmarks.flatMap(({ id, savedAt, ...source }) => {
          const idea = findIdea(source)
          return idea ? [{ id, savedAt, ...source, categoryName: '', card: toCard(idea) }] : []
        })
        return ok({ count: items.length, items } satisfies BookmarksResponse)
      },
    ],
    [
      'POST',
      /^\/bookmarks$/,
      ({ body }) => {
        const { categoryId, date, rank } = (body ?? {}) as Partial<SaveBookmarkRequest>
        if (!categoryId || !date || !rank) return fail(400, 'INVALID_INPUT')
        const source = { categoryId, date, rank }
        if (!findIdea(source)) return fail(404, 'IDEA_NOT_FOUND')
        const { bookmarks } = read()
        if (bookmarks.some((bookmark) => sameIdea(bookmark, source)))
          return fail(409, 'ALREADY_BOOKMARKED')
        const id = crypto.randomUUID()
        write({ bookmarks: [{ ...source, id, savedAt: now().toISOString() }, ...bookmarks] })
        return ok({ id }, 201)
      },
    ],
    [
      'DELETE',
      /^\/bookmarks$/,
      ({ query }) => {
        const ids = query.getAll('ids')
        if (ids.length === 0) return fail(400, 'INVALID_INPUT')
        write({ bookmarks: read().bookmarks.filter(({ id }) => !ids.includes(id)) })
        return done
      },
    ],
    [
      'GET',
      /^\/ideas\/([^/]+)\/reactions$/,
      ({ params: [ideaId] }) => {
        const { hearts } = read()
        const reaction = (type: 'USER' | 'BUILDER') => {
          const reacted = hearts.includes(`${ideaId}:${type}`)
          return { count: OTHERS_HEARTS[type] + (reacted ? 1 : 0), reacted }
        }
        return ok({
          USER: reaction('USER'),
          BUILDER: reaction('BUILDER'),
        } satisfies ReactionsResponse)
      },
    ],
    ...(['PUT', 'DELETE'] as const).flatMap((method): typeof routes => [
      [
        method,
        /^\/ideas\/([^/]+)\/reactions\/(USER|BUILDER)$/,
        ({ params: [ideaId, type] }) => {
          write({ hearts: toggled(read().hearts, `${ideaId}:${type}`, method === 'PUT') })
          return done
        },
      ],
      [
        method,
        /^\/comments\/([^/]+)\/like$/,
        ({ params: [commentId = ''] }) => {
          write({ hearts: toggled(read().hearts, commentId, method === 'PUT') })
          return done
        },
      ],
    ]),
    [
      'GET',
      /^\/ideas\/([^/]+)\/comments$/,
      ({ params: [ideaId = ''], query }) => {
        const comments = commentsOf(ideaId)
        // 커서는 마지막으로 보낸 댓글의 ID. 그사이 댓글이 늘거나 숨겨져도 이어지는 곳이 밀리지 않는다
        const sent = comments.findIndex(({ id }) => id === query.get('cursor'))
        const rest = comments.slice(sent + 1).filter(isVisible)
        const items = rest.slice(0, COMMENTS_PER_PAGE)
        return ok({
          totalCount: comments.filter(isVisible).length,
          items,
          nextCursor: rest.length > items.length ? (items.at(-1)?.id ?? null) : null,
        } satisfies CommentsResponse)
      },
    ],
    [
      'POST',
      /^\/ideas\/([^/]+)\/comments$/,
      ({ params: [ideaId = ''], body }) => addComment(ideaId, body),
    ],
    [
      'POST',
      /^\/comments\/([^/]+)\/replies$/,
      ({ params: [commentId = ''], body }) =>
        addComment(ideaIdOfComment(commentId), body, commentId),
    ],
    [
      'DELETE',
      /^\/comments\/([^/]+)$/,
      ({ params: [commentId = ''] }) => {
        if (!read().written.some(({ id }) => id === commentId)) return fail(403, 'NOT_MY_COMMENT')
        write({ deleted: toggled(read().deleted, commentId, true) })
        return done
      },
    ],
    ['POST', /^\/comments\/([^/]+)\/reports$/, () => done],
    [
      'POST',
      /^\/users\/([^/]+)\/block$/,
      ({ params: [userId = ''] }) => {
        write({ blocked: toggled(read().blocked, userId, true) })
        return done
      },
    ],
  ]

  /** 맞는 주소가 없으면 undefined. path에는 /api/v1을 붙이지 않는다 */
  return function handle(method: string, path: string, body?: unknown): Reply | undefined {
    const { pathname, searchParams: query } = new URL(path, 'http://example.local')
    for (const [routeMethod, pattern, handler] of routes) {
      const match = routeMethod === method && pattern.exec(pathname)
      if (match) return handler({ params: match.slice(1).map(decodeURIComponent), query, body })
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
