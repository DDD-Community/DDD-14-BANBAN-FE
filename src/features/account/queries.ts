import { queryOptions, useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/shared/api/client'
import { getSession, readPreferences, patchPreferences } from './api'
import type { Preferences, Provider, Session } from './model'
export const sessionOptions = queryOptions({
  queryKey: ['account', 'session'],
  queryFn: getSession,
  retry: false,
})
async function withSessionCheck<T>(client: QueryClient, request: () => Promise<T>) {
  try {
    return await request()
  } catch (error) {
    if (error instanceof ApiError && error.status === 401)
      await client.invalidateQueries({ queryKey: sessionOptions.queryKey })
    throw error
  }
}
export const preferencesOptions = (provider: Provider) =>
  queryOptions({
    queryKey: ['account', 'preferences', provider],
    queryFn: ({ client, signal }) => withSessionCheck(client, () => readPreferences(signal)),
    staleTime: 0,
    gcTime: 0,
    retry: false,
  })
export async function saveAccountPreferences(client: QueryClient, changes: Partial<Preferences>) {
  const saved = await withSessionCheck(client, () => patchPreferences(changes))
  client.setQueryData(sessionOptions.queryKey, (account) =>
    account ? { ...account, preferences: saved } : account,
  )
  return saved
}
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
