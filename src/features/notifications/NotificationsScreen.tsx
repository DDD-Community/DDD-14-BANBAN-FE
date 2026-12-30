import type { ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { cn } from '@/shared/lib/cn'
import { Header } from '@/shared/ui/header/Header'
import { Icon } from '@/shared/ui/icon/Icon'
import { LoadError } from '@/shared/ui/load-error/LoadError'
import { NotificationPermissionBanner } from '@/features/account/public'
import { inboxOptions, useInboxVisit, useMarkRead } from './queries'
import { notificationLink, receivedAt } from './model'

function InboxLayout({ onBack, children }: { onBack: () => void; children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-real-white pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <Header title="알림함" align="center" onBack={onBack} />
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  )
}

function InboxSkeleton() {
  return (
    <div role="status" aria-label="알림 불러오는 중" className="motion-safe:animate-pulse">
      {[1, 2, 3, 4].map((row) => (
        <div key={row} aria-hidden className="flex min-h-[88px] items-start gap-4 px-6 py-5">
          <span className="mt-1 size-4 shrink-0 rounded-full bg-gray-150" />
          <div className="flex-1 space-y-2 pt-1">
            <div className="h-4 w-2/3 rounded bg-gray-150" />
            <div className="h-3 rounded bg-gray-100" />
          </div>
          <span className="mt-1 h-3 w-10 rounded bg-gray-100" />
        </div>
      ))}
    </div>
  )
}

export function NotificationsSkeleton({ onBack }: { onBack: () => void }) {
  return (
    <InboxLayout onBack={onBack}>
      <InboxSkeleton />
    </InboxLayout>
  )
}

export function NotificationsScreen({
  onBack,
  onOpenSettings,
}: {
  onBack: () => void
  onOpenSettings?: () => void
}) {
  const inbox = useQuery(inboxOptions)
  useInboxVisit(inbox.data)
  const read = useMarkRead()
  return (
    <InboxLayout onBack={onBack}>
      <NotificationPermissionBanner onOpenSettings={onOpenSettings} />
      {inbox.isPending ? (
        <InboxSkeleton />
      ) : inbox.isError ? (
        <LoadError message="알림을 불러오지 못했어요" onRetry={() => void inbox.refetch()} />
      ) : inbox.data.length === 0 ? (
        <div className="mx-auto flex flex-col items-center gap-2 px-5 pt-[min(24dvh,220px)] text-center">
          <Icon name="notification" className="mb-2 size-9 text-gray-500" />
          <p className="text-head-3 text-fg-secondary">아직 알림이 없어요</p>
        </div>
      ) : (
        <ul aria-label="알림 목록">
          {inbox.data.map((item) => (
            <li key={item.id}>
              <Link
                {...notificationLink(item)}
                onClick={() => {
                  if (!item.read) read.mutate(item.id)
                }}
                className={cn(
                  'flex min-h-[88px] items-start gap-4 px-6 py-5 outline-offset-[-2px]',
                  !item.read && 'bg-lime/15',
                )}
              >
                {item.type === 'REPLY' ? (
                  <span
                    aria-hidden
                    className="relative mt-1 size-4 shrink-0 rounded-full bg-gray-400 after:absolute after:bottom-0 after:left-0 after:size-1.5 after:bg-inherit"
                  />
                ) : (
                  <Icon name="lightbulb" className="mt-0.5 size-4 shrink-0 text-gray-400" />
                )}
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-body-2 font-bold text-fg-primary">
                    {!item.read && <span className="sr-only">읽지 않음. </span>}
                    {item.title}
                  </p>
                  <p className="break-words text-body-3 text-fg-secondary">
                    {item.type === 'REPLY' ? '“' + item.body + '”' : item.body}
                  </p>
                </div>
                <time dateTime={item.createdAt} className="shrink-0 text-body-3 text-fg-tertiary">
                  {receivedAt(item.createdAt)}
                </time>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </InboxLayout>
  )
}
