import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { permissionOptions, syncPushDevice } from '@/features/account/public'
import { ideaKeys } from '@/features/idea'
import { watchPush } from '@/shared/platform/push'
import { Icon } from '@/shared/ui/icon/Icon'
import { IconButton } from '@/shared/ui/icon-button/IconButton'
import { notificationLink, pushMessage, type Message } from './model'
import { notificationKeys, useMarkRead } from './queries'

export function PushNotifications() {
  const client = useQueryClient()
  const navigate = useNavigate()
  const { data: permission } = useQuery(permissionOptions)
  const read = useMarkRead()
  const [message, setMessage] = useState<Message>()
  const lastOpened = useRef<string | undefined>(undefined)

  function open(item: Message) {
    lastOpened.current = item.id
    setMessage(undefined)
    read.mutate(item.id)
    void navigate(notificationLink(item))
  }

  const receive = useEffectEvent((incoming: Parameters<typeof pushMessage>[0], tapped: boolean) => {
    const item = pushMessage(incoming)
    void client.invalidateQueries({ queryKey: notificationKeys.all })
    if (!item) {
      if (tapped) void navigate({ to: '/notifications' })
      return
    }
    if (item.type === 'DAILY_IDEA') void client.invalidateQueries({ queryKey: ideaKeys.recent() })
    else void client.invalidateQueries({ queryKey: [...ideaKeys.all, 'community'] })
    if (tapped) {
      if (lastOpened.current === item.id) return
      open(item)
    } else if (lastOpened.current !== item.id && incoming.title) {
      setMessage(item)
    }
  })

  useEffect(() => {
    if (permission === undefined) return
    const controller = new AbortController()
    const { signal } = controller
    const warn = () => {
      if (!signal.aborted)
        console.warn('푸시 등록을 완료하지 못했어요. 앱 복귀 시 다시 확인합니다.')
    }
    const bridge = watchPush(
      {
        ready: () => {
          queueMicrotask(() => void sync())
        },
        token: (device) => {
          if (permission === 'granted') void syncPushDevice(device).catch(warn)
        },
        received: (incoming) => receive(incoming, false),
        opened: (incoming) => receive(incoming, true),
      },
      signal,
    )
    async function sync() {
      try {
        const plugin = await bridge
        if (signal.aborted) return
        if (permission === 'granted') await plugin?.refreshToken()
        else if (permission === 'denied') await syncPushDevice(null)
      } catch {
        warn()
      }
    }
    void sync()
    const refresh = async () => {
      if (document.hidden) return
      void client.invalidateQueries({ queryKey: notificationKeys.all })
      await client.invalidateQueries({ queryKey: permissionOptions.queryKey })
      if (!signal.aborted && client.getQueryData(permissionOptions.queryKey) === permission)
        void sync()
    }
    const resume = () => void refresh()
    document.addEventListener('visibilitychange', resume)
    return () => {
      controller.abort()
      document.removeEventListener('visibilitychange', resume)
    }
  }, [client, permission])

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(undefined), 5000)
    return () => clearTimeout(timer)
  }, [message])
  if (!message) return null
  return (
    <aside
      aria-label="새 알림"
      aria-live="polite"
      className="fixed inset-x-4 top-[calc(env(safe-area-inset-top)+1rem)] z-50 mx-auto flex max-w-[448px] items-center gap-4 rounded-2xl bg-real-white px-4 shadow-card"
    >
      <button
        type="button"
        className="flex min-w-0 flex-1 items-center gap-3 py-4 text-left"
        onClick={() => open(message)}
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-lime">
          <Icon name="notification" className="text-navy" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-body-2-sb text-fg-primary">{message.title}</span>
          <span className="line-clamp-2 break-words text-body-3 text-fg-secondary">
            {message.body}
          </span>
        </span>
      </button>
      <IconButton icon="close" label="알림 닫기" onClick={() => setMessage(undefined)} />
    </aside>
  )
}
