/// <reference types="vite/client" />
import type { ReactNode } from 'react'
import { QueryClientProvider, useQuery } from '@tanstack/react-query'
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useLocation,
  useNavigate,
} from '@tanstack/react-router'
import { sessionOptions } from '@/features/account/queries'
import { PushNotifications } from '@/features/notifications/PushNotifications'
import { FirstRunNotification } from '@/features/account/FirstRunNotification'
import type { RouterContext } from '@/router'
import appCss from '@/styles/app.css?url'

declare module '@tanstack/react-router' {
  interface HistoryState {
    firstRunNotification?: true
  }
}

/**
 * 아이폰은 글자가 16px보다 작은 입력칸을 누르면 화면을 확대한다. 댓글 입력칸이 14px이라 앱에서는 확대를 막는다.
 * 웹에서는 화면을 확대해서 보는 사람이 있어 그대로 둔다.
 */
const VIEWPORT = [
  'width=device-width',
  'initial-scale=1',
  'viewport-fit=cover',
  ...(import.meta.env.MODE === 'app' ? ['maximum-scale=1'] : []),
].join(', ')

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [{ charSet: 'utf-8' }, { name: 'viewport', content: VIEWPORT }, { title: '반반' }],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  component: RootComponent,
})

function RootComponent() {
  const { queryClient } = Route.useRouteContext()

  return (
    <RootDocument>
      <QueryClientProvider client={queryClient}>
        <Outlet />
        <FirstRunNotificationRoute />
        <PushRoute />
      </QueryClientProvider>
    </RootDocument>
  )
}

function PushRoute() {
  const session = useQuery({ ...sessionOptions, enabled: false })
  const ready = useLocation({
    select: ({ pathname }) => !['/', '/login', '/onboarding', '/spa-shell'].includes(pathname),
  })
  if (
    import.meta.env.MODE !== 'app' ||
    import.meta.env.VITE_ACCOUNT_DEMO === 'true' ||
    !ready ||
    !session.data?.preferences
  )
    return null
  return <PushNotifications key={session.data.provider} />
}

function FirstRunNotificationRoute() {
  const navigate = useNavigate()
  const open = useLocation({
    select: (location) =>
      location.pathname === '/home' && location.state.firstRunNotification === true,
  })
  if (!open) return null

  return (
    <FirstRunNotification
      onDone={() =>
        void navigate({
          to: '/home',
          search: true,
          replace: true,
          resetScroll: false,
          state: (previous) => ({ ...previous, firstRunNotification: undefined }),
        })
      }
    />
  )
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
