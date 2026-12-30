import { exampleComments } from './example-comments'
import { todayInSeoul } from '@/shared/lib/date'
import { useQuery, useQueryClient } from '@tanstack/react-query'

interface IdeaComment {
  id: string
  author: string
  text: string
}

interface IdeaCommentThread extends IdeaComment {
  mine?: boolean
  replies: IdeaComment[]
}

export const mockCommentIdea = {
  id: '4-' + todayInSeoul(new Date()) + '-1',
  keyword: '#듄3',
  title: '특별관 비교 서비스',
}

const fixture: IdeaCommentThread[] = exampleComments(mockCommentIdea.id).map((comment, index) => ({
  id: comment.id,
  author: comment.author.nickname,
  text: comment.content,
  mine: index === 1,
  replies: comment.replies.map((reply) => ({
    id: reply.id,
    author: reply.author.nickname,
    text: reply.content,
  })),
}))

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
