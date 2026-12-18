import { apiRequest } from '@/shared/api/client'
import { supportsNativeAccount } from '@/shared/platform/native-account'
import { mockAccountMode, mockClientSessionKey } from './session-device'
import { requestWithSession } from './server'

export async function contentRequest<T = void>(path: string, init: RequestInit = {}): Promise<T> {
  if (
    (await supportsNativeAccount()) ||
    (mockAccountMode() && sessionStorage.getItem(mockClientSessionKey))
  ) {
    return requestWithSession<T>(
      path,
      init.method,
      typeof init.body === 'string' ? JSON.parse(init.body) : undefined,
      init.signal,
    )
  }
  return apiRequest<T>(path, init)
}
