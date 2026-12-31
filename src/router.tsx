import { QueryClient } from '@tanstack/react-query'
import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

export interface RouterContext {
  queryClient: QueryClient
}

const PUSHED_PATHS = ['/archive', '/notifications']
const SETTINGS_SOURCES = ['/home', '/notifications']

/** 설정은 왼쪽에서 들어오므로 보관함·알림함과 반대 방향의 전환을 쓴다. */
function transitionTypes(from = '', to: string) {
  if (to === '/settings' && SETTINGS_SOURCES.includes(from)) return ['pop']
  if (from === '/settings' && SETTINGS_SOURCES.includes(to)) return ['push']
  if (from === '/home' && PUSHED_PATHS.includes(to)) return ['push']
  if (to === '/home' && PUSHED_PATHS.includes(from)) return ['pop']
  return false
}

// 전환 종류를 나누지 못하는 브라우저에서는 모든 이동에 기본 전환이 걸려서 아예 끈다
const canPush =
  typeof window !== 'undefined' &&
  window.CSS?.supports?.('selector(:active-view-transition-type(push))')

export function getRouter() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
  })

  return createRouter({
    routeTree,
    context: { queryClient } satisfies RouterContext,
    // ?comment= 로 열면 그 댓글로 가야 해서, 받아 둔 댓글이 먼저 그려져도 맨 위로 되돌리지 않는다
    scrollRestoration: ({ location }) => !('comment' in location.search),
    defaultPreload: 'intent',
    defaultViewTransition: canPush && {
      types: ({ fromLocation, toLocation }) =>
        transitionTypes(fromLocation?.pathname, toLocation.pathname),
    },
    hydrate: async () => {
      if (import.meta.env.DEV && import.meta.env.MODE === 'mock') {
        const { network } = await import('virtual:msw')
        const { createMockHandlers } = await import('@/shared/mocks/handlers')
        const { accountHandlers } = await import('@/features/account/mocks')
        network.configure({
          handlers: [
            ...accountHandlers(location.origin, true),
            ...createMockHandlers(location.origin),
          ],
          onUnhandledFrame: 'bypass',
        })
        await network.enable()
      }
    },
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
