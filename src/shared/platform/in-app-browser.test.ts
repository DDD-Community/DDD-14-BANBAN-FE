import { beforeEach, expect, it, vi } from 'vitest'
import { openInAppBrowser } from './in-app-browser'

const bridge = vi.hoisted(() => ({
  isNativePlatform: vi.fn(),
  isPluginAvailable: vi.fn(),
  open: vi.fn(),
}))

vi.mock('@capacitor/core', () => ({ Capacitor: bridge }))
vi.mock('@capacitor/browser', () => ({ Browser: { open: bridge.open } }))

const url = 'https://example.com/article'

const openTab = vi.fn()

beforeEach(() => {
  vi.resetAllMocks()
  bridge.isPluginAvailable.mockReturnValue(true)
  vi.stubGlobal('open', openTab)
  return () => vi.unstubAllGlobals()
})

it('앱에서는 인앱 브라우저로 연다', async () => {
  bridge.isNativePlatform.mockReturnValue(true)

  await openInAppBrowser(url)

  expect(bridge.open).toHaveBeenCalledWith({ url })
  expect(openTab).not.toHaveBeenCalled()
})

it('웹이나 플러그인이 없는 예전 앱에서는 새 창으로 연다', async () => {
  bridge.isNativePlatform.mockReturnValue(false)
  await openInAppBrowser(url)

  bridge.isNativePlatform.mockReturnValue(true)
  bridge.isPluginAvailable.mockReturnValue(false)
  await openInAppBrowser(url)

  expect(openTab).toHaveBeenCalledTimes(2)
  expect(bridge.open).not.toHaveBeenCalled()
})
