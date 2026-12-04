import type { ReactElement, ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, type RenderOptions } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

/**
 * 테스트 전용 QueryClient.
 * 실패한 요청을 재시도하면 에러 상태 테스트가 느려지고 불안정해지므로 재시도를 끈다.
 */
export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false },
    },
  })
}

interface Options extends Omit<RenderOptions, 'wrapper'> {
  queryClient?: QueryClient
}

/**
 * 앱과 같은 Provider로 감싸서 렌더하고, 사용자 입력 도구(user)도 함께 돌려준다.
 *
 * @example
 * const { user } = renderWithProviders(<SaveButton />)
 * await user.click(screen.getByRole('button', { name: '저장하기' }))
 */
export function renderWithProviders(
  ui: ReactElement,
  { queryClient = createTestQueryClient(), ...options }: Options = {},
) {
  function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }

  return {
    user: userEvent.setup(),
    queryClient,
    ...render(ui, { wrapper: Wrapper, ...options }),
  }
}
