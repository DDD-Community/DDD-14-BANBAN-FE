import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import {
  notificationPermission,
  openNotificationSettings,
  requestNotificationOptIn,
} from '@/shared/platform/notification-permission'
import { Icon } from '@/shared/ui/icon/Icon'
import { permissionOptions, sessionOptions } from './queries'

export async function enableNotifications(client: QueryClient) {
  const granted = await requestNotificationOptIn()
  await client.invalidateQueries({ queryKey: permissionOptions.queryKey })
  if (!granted) throw new Error('기기 설정에서 알림을 허용한 뒤 다시 켜 주세요.')
}

export function NotificationPermissionBanner({ onOpenSettings }: { onOpenSettings?: () => void }) {
  const { data: account } = useQuery({ ...sessionOptions, enabled: false })
  const prefs = account?.preferences
  const disabledInApp = prefs?.notifications === false && prefs.replyNotifications === false
  const { data: permission } = useQuery(permissionOptions)
  const client = useQueryClient()
  const open = useMutation({
    mutationFn: async () => {
      if ((await notificationPermission()) === 'denied') await openNotificationSettings()
      else await requestNotificationOptIn()
    },
    onSettled: () => client.invalidateQueries({ queryKey: permissionOptions.queryKey }),
  })
  useEffect(() => {
    const check = () => {
      if (!document.hidden) void client.invalidateQueries({ queryKey: permissionOptions.queryKey })
    }
    document.addEventListener('visibilitychange', check)
    return () => document.removeEventListener('visibilitychange', check)
  }, [client])
  if (!permission) return null
  if (permission === 'granted') {
    if (!disabledInApp || !onOpenSettings) return null
    return (
      <button
        type="button"
        className="mx-4 my-2 flex min-h-12 items-center gap-3 rounded-xl bg-lime-50 px-4 text-body-2 text-fg-primary"
        onClick={onOpenSettings}
      >
        <Icon name="notification" className="shrink-0 text-navy" />
        뜰각 알림이 꺼져 있어요
        <span className="ml-auto text-body-2-sb underline">알림 설정</span>
      </button>
    )
  }
  const denied = permission === 'denied'
  return (
    <div className="mx-4 my-2 rounded-xl bg-lime-50 px-4 py-3">
      <button
        type="button"
        className="flex min-h-11 w-full items-center gap-3 text-left"
        disabled={open.isPending}
        onClick={() => open.mutate()}
      >
        <Icon name="notification" className="shrink-0 text-navy" />
        <span className="flex-1 text-body-2 text-fg-primary">
          {denied ? '기기 알림이 꺼져 있어요' : '새 알림을 받아 보세요'}
        </span>
        <span className="text-body-2-sb text-fg-primary underline">
          {denied ? '설정 열기' : '알림 허용'}
        </span>
      </button>
      {open.isError && (
        <p role="alert" className="text-body-3 text-fg-secondary">
          기기의 설정에서 뜰각 알림을 허용해 주세요.
        </p>
      )}
    </div>
  )
}
