import type { Meta, StoryObj } from '@storybook/react-vite'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fn } from 'storybook/test'
import { exampleComments } from '@/shared/mocks/example-comments'
import type { Comment, Reactions } from '../model'
import { communityKeys } from '../queries'
import { CommentSection } from './CommentSection'
import { TryCards } from './TryCards'

const ideaId = 'story'

interface StoryArgs {
  comments: Comment[]
  focusCommentId?: string
}

/** 서버 요청 없이 미리 넣어 둔 댓글로 보여 준다. 쓰기·신고 같은 요청은 실패 안내가 뜬다 */
const meta = {
  title: 'features/community/하트와 댓글',
  args: { comments: exampleComments('4-2026-12-27-1') },
  argTypes: { comments: { control: false }, focusCommentId: { control: false } },
  render: ({ comments, focusCommentId }) => {
    const client = new QueryClient({
      defaultOptions: { queries: { staleTime: Infinity, retry: false } },
    })
    client.setQueryData<Reactions>(communityKeys.reactions(ideaId), {
      USER: { count: 12, reacted: false },
      BUILDER: { count: 12, reacted: true },
    })
    client.setQueryData<Comment[]>(communityKeys.comments(ideaId), comments)
    return (
      <QueryClientProvider client={client}>
        <div className="w-[393px] bg-white">
          <TryCards ideaId={ideaId} onNotify={fn()} />
          <CommentSection ideaId={ideaId} focusCommentId={focusCommentId} onNotify={fn()} />
        </div>
      </QueryClientProvider>
    )
  },
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

/** 확정 디자인 '상세'의 하트·댓글과 비교 */
export const Default: Story = { name: '댓글 있음 (피그마 비교)' }

/** 답글 알림으로 들어오면 답글을 펼친 채로 보여 준다 */
export const Expanded: Story = {
  name: '답글 펼침',
  args: { focusCommentId: '4-2026-12-27-1:3:1' },
}

/** 한도(200자)를 꽉 채운 댓글 */
export const LongComment: Story = {
  name: '긴 댓글',
  args: { comments: exampleComments('2-2026-12-27-2').slice(0, 3) },
}

/** 답글이 달린 댓글을 지웠을 때. 시안이 없어 문구와 색은 임시로 정했다 */
export const Deleted: Story = {
  name: '삭제된 댓글',
  args: {
    comments: exampleComments('4-2026-12-27-1').map((comment, index) =>
      index === 1 ? { ...comment, deleted: true } : comment,
    ),
  },
}

export const Empty: Story = { name: '댓글 없음', args: { comments: [] } }
