import { QueryClient } from '@tanstack/react-query'
import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

export interface RouterContext {
  queryClient: QueryClient
}

/** 홈에서 열면 옆에서 밀려 들어오는 화면. TODO(알림함): 알림함 라우트가 들어오면 더한다 */
const PUSHED_PATHS = ['/archive']

/** 확정 디자인 '(Push)'. 홈에서 열 때는 push, 홈으로 돌아올 때는 pop이고 나머지 이동은 바로 바뀐다 */
function transitionTypes(from = '', to: string) {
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
    scrollRestoration: true,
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
