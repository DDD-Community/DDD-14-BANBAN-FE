import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { cn } from '@/shared/lib/cn'
import { Header } from '@/shared/ui/header/Header'
import { Icon } from '@/shared/ui/icon/Icon'
import { LoadError } from '@/shared/ui/load-error/LoadError'
import { NotificationPermissionBanner } from '@/features/account/public'
import { inboxOptions, useMarkRead } from './queries'
import { notificationLink, receivedAt } from './model'

export function NotificationsScreen({
  onBack,
  onOpenSettings,
}: {
  onBack: () => void
  onOpenSettings?: () => void
}) {
  const inbox = useQuery(inboxOptions)
  const read = useMarkRead()
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-real-white pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <Header title="알림함" align="center" onBack={onBack} />
      <main className="flex flex-1 flex-col">
        <NotificationPermissionBanner onOpenSettings={onOpenSettings} />
        {inbox.isPending ? (
          <p className="m-auto text-body-2 text-fg-tertiary" role="status">
            알림을 불러오는 중이에요.
          </p>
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
      </main>
    </div>
  )
}
