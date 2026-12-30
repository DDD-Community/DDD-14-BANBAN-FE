import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { openShareSheet } from './share'

const bridge = vi.hoisted(() => ({
  isNativePlatform: vi.fn(),
  isPluginAvailable: vi.fn(),
  share: vi.fn(),
}))

vi.mock('@capacitor/core', () => ({ Capacitor: bridge }))
vi.mock('@capacitor/share', () => ({ Share: { share: bridge.share } }))

const content = { title: '뜰각', text: '특별관 비교 서비스' }

function stubNavigator(value: Partial<Navigator>) {
  vi.stubGlobal('navigator', { ...navigator, ...value })
}

beforeEach(() => {
  vi.resetAllMocks()
  bridge.isNativePlatform.mockReturnValue(false)
  bridge.isPluginAvailable.mockReturnValue(true)
})
afterEach(() => vi.unstubAllGlobals())

describe('openShareSheet', () => {
  it('앱에서는 휴대폰 공유 창을 열고, 닫으면 cancelled', async () => {
    bridge.isNativePlatform.mockReturnValue(true)

    await expect(openShareSheet(content)).resolves.toBe('shared')
    expect(bridge.share).toHaveBeenCalledWith(content)

    bridge.share.mockRejectedValue(new Error('Share canceled'))
    await expect(openShareSheet(content)).resolves.toBe('cancelled')
  })

  it('브라우저에서는 브라우저 공유 창을 열고, 닫으면 cancelled', async () => {
    const share = vi.fn().mockResolvedValue(undefined)
    stubNavigator({ share })
    await expect(openShareSheet(content)).resolves.toBe('shared')

    share.mockRejectedValue(new DOMException('닫음', 'AbortError'))
    await expect(openShareSheet(content)).resolves.toBe('cancelled')
  })

  it('공유 창이 없으면 글과 주소를 복사한다', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    stubNavigator({ share: undefined, clipboard: { writeText } as unknown as Clipboard })

    await expect(openShareSheet({ ...content, url: 'https://example.com' })).resolves.toBe('copied')
    expect(writeText).toHaveBeenCalledWith('특별관 비교 서비스\nhttps://example.com')
  })

  it('취소가 아닌 실패는 그대로 알린다', async () => {
    stubNavigator({ share: vi.fn().mockRejectedValue(new Error('권한 없음')) })

    await expect(openShareSheet(content)).rejects.toThrow('권한 없음')
  })
})
