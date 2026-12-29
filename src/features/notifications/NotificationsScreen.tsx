import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { cn } from '@/shared/lib/cn'
import {
  isIdeaDiscussionMock,
  mockCommentIdea,
  useMockIdeaComments,
} from '@/shared/mocks/idea-comments'
import { Header } from '@/shared/ui/header/Header'
import { Icon } from '@/shared/ui/icon/Icon'

const readKey = ['notification-preview', 'read-ids'] as const
const newIdeas = [
  { id: 'new-ideas-today', text: 'MCP 서버 비교 보드 외 2개', date: '어제', unread: true },
  { id: 'new-ideas-yesterday', text: '중고 옷 시세 비교 외 4개', date: '12월 24일', unread: false },
]

function NotificationRow({
  reply,
  title,
  text,
  date,
  unread,
}: {
  reply?: boolean
  title: string
  text: string
  date: string
  unread: boolean
}) {
  return (
    <>
      {reply ? (
        <span
          aria-hidden
          className="relative mt-1 size-4 shrink-0 rounded-full bg-gray-400 after:absolute after:bottom-0 after:left-0 after:size-1.5 after:bg-inherit"
        />
      ) : (
        <Icon name="lightning" className="mt-0.5 size-4 shrink-0 text-gray-400" />
      )}
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-body-2 font-bold text-fg-primary">
          {unread && <span className="sr-only">읽지 않음. </span>}
          {title}
        </p>
        <p className="break-words text-body-3 text-fg-secondary">{text}</p>
      </div>
      <span className="shrink-0 text-body-3 text-fg-tertiary">{date}</span>
    </>
  )
}

export function NotificationsScreen({ onBack }: { onBack: () => void }) {
  const preview = isIdeaDiscussionMock()
  const { threads } = useMockIdeaComments()
  const client = useQueryClient()
  const { data: readIds } = useQuery({
    queryKey: readKey,
    queryFn: (): string[] => [],
    initialData: [],
    staleTime: Infinity,
    gcTime: Infinity,
    enabled: preview,
  })
  const markRead = (id: string) =>
    client.setQueryData<string[]>(readKey, (previous = []) =>
      previous.includes(id) ? previous : [...previous, id],
    )
  const row = (unread: boolean) =>
    cn(
      'flex min-h-[88px] items-start gap-4 px-6 py-5 outline-offset-[-2px]',
      unread && 'bg-lime/15',
    )
  const replies = threads.filter(({ mine }) => mine).flatMap(({ replies }) => replies)

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-real-white pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <Header title="알림함" align="center" onBack={onBack} />
      <main className="flex flex-1 flex-col">
        {preview ? (
          <ul aria-label="알림 목록">
            {replies.map((reply, index) => {
              const unread = index < 2 && !readIds.includes(reply.id)
              return (
                <li key={reply.id}>
                  <Link
                    to="/ideas/$ideaId"
                    params={{ ideaId: mockCommentIdea.id }}
                    search={{ view: 'spread', comment: reply.id }}
                    resetScroll={false}
                    onClick={() => markRead(reply.id)}
                    className={row(unread)}
                  >
                    <NotificationRow
                      reply
                      title="내 댓글에 답글이 달렸어요"
                      text={`“${reply.text}”`}
                      date="10분 전"
                      unread={unread}
                    />
                  </Link>
                </li>
              )
            })}
            {newIdeas.map((item) => {
              const unread = item.unread && !readIds.includes(item.id)
              return (
                <li key={item.id}>
                  <Link to="/home" onClick={() => markRead(item.id)} className={row(unread)}>
                    <NotificationRow
                      title="오늘의 새 아이디어"
                      text={item.text}
                      date={item.date}
                      unread={unread}
                    />
                  </Link>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="mx-auto flex flex-col items-center gap-2 px-5 pt-[min(24dvh,220px)] text-center">
            <Icon name="folder" className="mb-2 size-9 text-gray-500" />
            <p className="text-head-3 text-fg-secondary">아직 알림이 없어요</p>
            <p className="text-body-2 text-fg-tertiary">알림함을 준비 중이에요.</p>
          </div>
        )}
      </main>
    </div>
  )
}
