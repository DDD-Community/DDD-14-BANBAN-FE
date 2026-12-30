import type { FirebaseMessagingPlugin, Notification } from '@capacitor-firebase/messaging'
import type { PluginListenerHandle } from '@capacitor/core'

export type PushDevice = { token: string; platform: 'IOS' | 'ANDROID' }

let messaging: FirebaseMessagingPlugin | undefined

/** 네이티브 브리지만 사용한다. 웹용 Firebase SDK와 서비스 워커는 초기화하지 않는다. */
export async function watchPush(
  events: {
    received: (message: Notification) => void
    opened: (message: Notification) => void
    token: (device: PushDevice) => void
    ready: () => void
  },
  signal: AbortSignal,
) {
  const { Capacitor, registerPlugin } = await import('@capacitor/core')
  const platform = Capacitor.getPlatform()
  if (
    signal.aborted ||
    (platform !== 'ios' && platform !== 'android') ||
    !Capacitor.isPluginAvailable('FirebaseMessaging')
  )
    return
  const plugin = (messaging ??= registerPlugin<FirebaseMessagingPlugin>('FirebaseMessaging'))
  const handles: PluginListenerHandle[] = []
  const cleanup = () => {
    for (const handle of handles.splice(0)) void handle.remove()
  }
  signal.addEventListener('abort', cleanup, { once: true })
  const token = ({ token }: { token: string }) => {
    if (!signal.aborted && token)
      events.token({ token, platform: platform === 'ios' ? 'IOS' : 'ANDROID' })
  }
  const subscribe = async (pending: Promise<PluginListenerHandle>) => {
    const handle = await pending
    if (signal.aborted) await handle.remove()
    else handles.push(handle)
  }
  const refreshToken = async () => {
    if (!signal.aborted) token(await plugin.getToken())
  }
  try {
    await Promise.all([
      subscribe(
        plugin.addListener('notificationReceived', ({ notification }) => {
          if (!signal.aborted && !document.hidden) events.received(notification)
        }),
      ),
      subscribe(
        plugin.addListener('notificationActionPerformed', ({ notification, actionId }) => {
          if (!signal.aborted && actionId === 'tap') events.opened(notification)
        }),
      ),
      subscribe(plugin.addListener('tokenReceived', token)),
      ...(platform === 'ios'
        ? [
            subscribe(
              plugin.addListener('apnsTokenReceived', () => {
                if (!signal.aborted) events.ready()
              }),
            ),
          ]
        : []),
    ])
    return { refreshToken }
  } catch (error) {
    cleanup()
    throw error
  }
}
