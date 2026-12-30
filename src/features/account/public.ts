import { apiRequest } from '@/shared/api/client'
import { supportsNativeAccount } from '@/shared/platform/native-account'
import { mockAccountMode, mockClientSessionKey } from './session-device'
import { requestWithSession } from './server'

export async function contentRequest<T = void>(path: string, init: RequestInit = {}): Promise<T> {
  // 테스트 계정 빌드는 서버에 로그인하지 않으므로 예시 데이터로 답한다
  if (import.meta.env.VITE_ACCOUNT_DEMO === 'true') {
    const { exampleRequest } = await import('@/shared/mocks/example-request')
    return exampleRequest<T>(path, init)
  }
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

export { NotificationPermissionBanner } from './NotificationPermissionBanner'
export { permissionOptions } from './queries'
export { syncPushDevice } from './server'
