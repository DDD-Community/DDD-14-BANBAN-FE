import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { getSession } from './api'
import type { Session } from './model'
export const sessionOptions = queryOptions({
  queryKey: ['account', 'session'],
  queryFn: getSession,
  retry: false,
})
export function useAccountMutation<T>(
  mutationFn: (input: T) => Promise<Session>,
  beforeSessionChange?: () => void | Promise<void>,
) {
  const client = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: async (session) => {
      await client.cancelQueries({ queryKey: sessionOptions.queryKey })
      try {
        await beforeSessionChange?.()
      } finally {
        client.setQueryData(sessionOptions.queryKey, session)
      }
    },
  })
}
