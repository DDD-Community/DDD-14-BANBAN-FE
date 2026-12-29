import { useQuery, useQueryClient } from '@tanstack/react-query'

export interface IdeaComment {
  id: string
  author: string
  text: string
}

interface IdeaCommentThread extends IdeaComment {
  mine?: boolean
  replies: IdeaComment[]
}

export const mockCommentIdea = {
  id: '1-2026-12-01-1',
  keyword: '#MCP',
  title: 'MCP 서버 비교 보드',
}

const fixture: IdeaCommentThread[] = [
  {
    id: 'mock-comment-1',
    author: '졸린 수달',
    text: '저도 매번 하나씩 찾아봤어요. 있으면 바로 쓸 것 같아요.',
    replies: [],
  },
  {
    id: 'preview-comment',
    author: '바쁜 다람쥐',
    text: '팀에서 써 본 도구도 한곳에 모아 비교할 수 있으면 좋겠어요.',
    mine: true,
    replies: [
      { id: 'mock-reply-1', author: '느긋한 판다', text: '저도요. 종류별로 보이면 더 좋겠어요.' },
      {
        id: 'mock-reply-2',
        author: '졸린 수달',
        text: '설치 방법도 같이 확인할 수 있으면 편하겠어요.',
      },
      { id: 'mock-reply-3', author: '신나는 토끼', text: '팀에서 비교할 때 바로 써 보고 싶어요.' },
    ],
  },
  {
    id: 'mock-comment-3',
    author: '느긋한 고래',
    text: '도구별로 지원하는 환경도 같이 알려주면 좋겠어요.',
    replies: [],
  },
]

export const isIdeaDiscussionMock = () => import.meta.env.DEV && import.meta.env.MODE === 'mock'

const mockThreadKey = ['idea-discussion-mock'] as const
const emptyThreads: IdeaCommentThread[] = []

export function useMockIdeaComments() {
  const client = useQueryClient()
  const enabled = isIdeaDiscussionMock()
  const { data } = useQuery({
    queryKey: mockThreadKey,
    queryFn: () => fixture,
    initialData: enabled ? fixture : emptyThreads,
    staleTime: Infinity,
    gcTime: Infinity,
    enabled,
  })

  return {
    threads: enabled ? data : emptyThreads,
    remove: (ids: string[]) =>
      client.setQueryData<IdeaCommentThread[]>(mockThreadKey, (threads) =>
        threads?.filter((thread) => !ids.includes(thread.id)),
      ),
  }
}
