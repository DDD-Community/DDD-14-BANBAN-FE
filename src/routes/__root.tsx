/// <reference types="vite/client" />
import type { ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useLocation,
  useNavigate,
} from '@tanstack/react-router'
import { FirstRunNotification } from '@/features/account/FirstRunNotification'
import { mockAccountMode } from '@/features/account/session-device'
import type { RouterContext } from '@/router'
import appCss from '@/styles/app.css?url'

declare module '@tanstack/react-router' {
  interface HistoryState {
    mockFirstRunNotification?: true
  }
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { title: '반반' },
    ],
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
        {mockAccountMode() && <FirstRunNotificationRoute />}
      </QueryClientProvider>
    </RootDocument>
  )
}

function FirstRunNotificationRoute() {
  const navigate = useNavigate()
  const open = useLocation({
    select: (location) =>
      location.pathname === '/home' && location.state.mockFirstRunNotification === true,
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
          state: (previous) => ({ ...previous, mockFirstRunNotification: undefined }),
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
