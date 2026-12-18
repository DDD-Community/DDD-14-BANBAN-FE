import { QueryClient } from '@tanstack/react-query'
import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

export interface RouterContext {
  queryClient: QueryClient
}

export function getRouter() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
  })

  return createRouter({
    routeTree,
    context: { queryClient } satisfies RouterContext,
    scrollRestoration: true,
    defaultPreload: 'intent',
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
