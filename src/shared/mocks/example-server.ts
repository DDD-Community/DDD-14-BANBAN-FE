import type {
  CommentResponse,
  MyCommentsResponse,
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
  readNotifications: string[]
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
  readNotifications: [],
  blocked: [],
})
/** 하트를 누른 다른 사람 수 */
const OTHERS_HEARTS = { USER: 12, BUILDER: 11 }
const MY_ID = 'me'
/** 테스트 계정의 기본 닉네임(features/account)과 같다. 다르면 내 댓글을 알아보지 못한다 */
const MY_NICKNAME = '뜰각러'

const ok = (body: object, status = 200): Reply => ({ status, body })
const done: Reply = { status: 204 }
/** 실제 서버도 댓글 쪽 404에는 code가 없다 */
const fail = (status: number, code?: string): Reply => ({ status, body: { code } })

const sameIdea = (a: SaveBookmarkRequest, b: SaveBookmarkRequest) =>
  a.categoryId === b.categoryId && a.date === b.date && a.rank === b.rank

/** 켜고 끄는 값. on이면 넣고 아니면 뺀다 */
const toggled = (list: string[], value: string, on: boolean) => [
  ...list.filter((item) => item !== value),
  ...(on ? [value] : []),
]

/**
 * 서버 대신 예시 데이터로 답하는 작은 서버.
 * `pnpm dev:mock`(MSW)과 테스트 계정 빌드(VITE_ACCOUNT_DEMO)가 같이 써서, 두 곳의 동작이 같다.
 * 바뀐 값은 앱을 끌 때까지 sessionStorage에 남는다.
 */
export function createExampleServer(
  now = () => new Date(),
  { seedNotifications = false, seedMyComment = false } = {},
) {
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

  const idOf = ({ categoryId, date, rank }: ExampleIdea) => [categoryId, date, rank].join('-')
  // 답글 알림이 가리키는 원댓글을 개발용 보관함에서도 내 댓글로 보여 준다.
  const first = seedMyComment && exampleIdeas(now())[0]
  const seeded = first ? [{ id: idOf(first) + ':2', ideaId: idOf(first) }] : []

  /** 서버처럼 댓글과 답글을 한 목록으로, 오래된 것부터 준다 */
  const commentsOf = (ideaId: string): CommentResponse[] => {
    const { hearts, written, deleted, blocked } = read()
    const examples = exampleComments(ideaId)
      .reverse()
      .flatMap(({ replies, ...comment }) => [
        { ...comment, parentId: null },
        ...replies.map((reply) => ({ ...reply, parentId: comment.id })),
      ])
    const mine = written
      .filter((item) => item.ideaId === ideaId)
      .reverse()
      .map(({ parentId = null, ...item }) => ({
        ...item,
        parentId,
        author: { id: MY_ID, nickname: MY_NICKNAME },
        likeCount: 0,
      }))
    const all = [...examples, ...mine]

    // 차단한 사람의 댓글은 거기 달린 답글까지 빠지고, 지운 댓글은 답글이 남아 있을 때만 자리가 남는다
    const isBlocked = (commentId: string | null) =>
      all.some(({ id, author }) => id === commentId && blocked.includes(author.id))
    const isDeleted = (id: string) => deleted.includes(id)
    const visible = all.filter(({ id, parentId }) => !isBlocked(id) && !isBlocked(parentId))
    const hasReply = (commentId: string) =>
      visible.some(({ id, parentId }) => parentId === commentId && !isDeleted(id))

    return visible
      .filter(({ id }) => !isDeleted(id) || hasReply(id))
      .map(({ id, parentId, author, content, likeCount }) => {
        const erased = isDeleted(id)
        const hearted = !erased && hearts.includes(id)
        return {
          id,
          parentId,
          authorId: erased ? null : author.id,
          nickname: erased ? null : author.nickname,
          body: erased ? null : content,
          deleted: erased,
          heartCount: erased ? 0 : likeCount + (hearted ? 1 : 0),
          hearted,
          createdAt: now().toISOString(),
          updatedAt: now().toISOString(),
        }
      })
  }

  /** 예시 댓글 ID는 `아이디어 ID:번호`이고, 내가 쓴 댓글은 written에서 찾는다 */
  const ideaIdOfComment = (commentId: string) =>
    read().written.find(({ id }) => id === commentId)?.ideaId ?? commentId.split(':')[0]!

  /** 지우거나 숨기지 않은 댓글 */
  const findComment = (commentId: string) =>
    commentsOf(ideaIdOfComment(commentId)).find(({ id, deleted }) => id === commentId && !deleted)

  const ideaIdFrom = (query: URLSearchParams) =>
    ['categoryId', 'date', 'rank'].map((key) => query.get(key)).join('-')

  /** 보관함의 '내가 쓴 댓글'. 방금 쓴 것부터 */
  const myComments = (): MyCommentsResponse => ({
    items: [...read().written, ...seeded].flatMap(({ id, ideaId }) => {
      const idea = exampleIdeas(now()).find((item) => idOf(item) === ideaId)
      const comments = commentsOf(ideaId).filter(({ deleted }) => !deleted)
      const comment = comments.find((item) => item.id === id)
      if (!idea || !comment) return []
      return {
        id,
        ideaId,
        title: idea.content.idea_name,
        content: comment.body ?? '',
        likeCount: comment.heartCount,
        replyCount: comments.filter(({ parentId }) => parentId === id).length,
      }
    }),
  })

  const removeComments = (ids: string[]): Reply => {
    if (!ids.length) return fail(400, 'INVALID_INPUT')
    const { written, deleted } = read()
    const owned = [...written, ...seeded].map(({ id }) => id)
    if (ids.some((id) => !owned.includes(id))) return fail(403, 'NOT_MY_COMMENT')
    write({ deleted: [...new Set([...deleted, ...ids])] })
    return ok(myComments())
  }

  function notifications() {
    if (!seedNotifications) return []
    const [first] = exampleIdeas(now())
    if (!first) return []
    const { categoryId, date, rank } = first
    const reply = exampleComments(categoryId + '-' + date + '-' + rank)[1]?.replies[0]
    const readIds = read().readNotifications
    const createdAt = new Date(now().getTime() - 600000).toISOString()
    return [
      ...(reply
        ? [
            {
              id: 'mock-reply',
              type: 'REPLY',
              title: '내 댓글에 답글이 달렸어요',
              body: reply.content,
              date,
              categoryId,
              rank,
              commentId: reply.id,
              read: readIds.includes('mock-reply'),
              createdAt,
            },
          ]
        : []),
      {
        id: 'mock-daily',
        type: 'DAILY_IDEA',
        title: '오늘의 새 아이디어',
        body: first.content.idea_name + ' 외 4개',
        date,
        read: readIds.includes('mock-daily'),
        createdAt,
      },
    ]
  }

  type Handler = (request: { params: string[]; query: URLSearchParams; body: unknown }) => Reply
  const routes: [method: string, pattern: RegExp, handler: Handler][] = [
    ['GET', /^\/notifications$/, () => ok({ notifications: notifications() })],
    [
      'GET',
      /^\/notifications\/unread-count$/,
      () => ok({ count: notifications().filter((item) => !item.read).length }),
    ],
    [
      'PUT',
      /^\/notifications\/([^/]+)\/read$/,
      ({ params: [id = ''] }) => {
        write({ readNotifications: toggled(read().readNotifications, id, true) })
        return done
      },
    ],
    [
      'GET',
      /^\/trend-ideas\/card-news\/recent$/,
      () =>
        ok({
          ideas: exampleIdeas(now()).map(({ categoryId, date, rank, content }) => ({
            categoryId,
            date,
            rank,
            keyword: content.keyword,
            ideaName: content.idea_name,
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
        /^\/comments\/([^/]+)\/heart$/,
        ({ params: [commentId = ''] }) => {
          if (!findComment(commentId)) return fail(404)
          write({ hearts: toggled(read().hearts, commentId, method === 'PUT') })
          return done
        },
      ],
    ]),
    ['GET', /^\/users\/me\/nickname$/, () => ok({ nickname: MY_NICKNAME })],
    ['GET', /^\/users\/me\/comments$/, () => ok(myComments())],
    ['DELETE', /^\/users\/me\/comments$/, ({ query }) => removeComments(query.getAll('ids'))],
    [
      'GET',
      /^\/trend-ideas\/card-news\/comments$/,
      ({ query }) => ok(commentsOf(ideaIdFrom(query))),
    ],
    [
      'POST',
      /^\/trend-ideas\/card-news\/comments$/,
      ({ query, body }) => {
        const { body: content, parentId } = (body ?? {}) as { body?: unknown; parentId?: string }
        if (typeof content !== 'string' || !content.trim()) return fail(400, 'INVALID_INPUT')
        // 답글에는 다시 답글을 달 수 없다
        const parent = parentId && findComment(parentId)
        if (parentId && (!parent || parent.parentId)) return fail(404)
        const ideaId = ideaIdFrom(query)
        const id = crypto.randomUUID()
        write({ written: [{ id, ideaId, parentId, content: content.trim() }, ...read().written] })
        return ok(findComment(id)!, 201)
      },
    ],
    [
      'DELETE',
      /^\/comments\/([^/]+)$/,
      ({ params: [commentId = ''] }) => {
        if (findComment(commentId)?.authorId !== MY_ID) return fail(404)
        write({ deleted: toggled(read().deleted, commentId, true) })
        return done
      },
    ],
    [
      'POST',
      /^\/comments\/([^/]+)\/reports$/,
      ({ params: [commentId = ''], body }) => {
        const comment = findComment(commentId)
        if (!comment) return fail(404)
        const { reason } = (body ?? {}) as { reason?: unknown }
        const valid = typeof reason === 'string' && reason.trim() && comment.authorId !== MY_ID
        return valid ? done : fail(400, 'INVALID_INPUT')
      },
    ],
    [
      'PUT',
      /^\/users\/me\/blocks\/([^/]+)$/,
      ({ params: [userId = ''] }) => {
        if (userId === MY_ID) return fail(400, 'INVALID_INPUT')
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

/** 상세와 보관함 응답에 같이 들어가는 카드 */
function toCard({ rank, content, sources }: ExampleIdea): IdeaDetailResponse['card'] {
  return {
    keyword: content.keyword,
    aiAnalysis: {
      rank,
      idea: content.solution,
      background: content.happening,
      painPoints: content.pain,
      coreFeatures: content.features.map(({ name }) => name),
    },
    sources,
  }
}
