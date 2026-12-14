import { afterEach, describe, expect, it, vi } from 'vitest'
import { SHARE_LINK, shareIdea } from './share'

const content = { title: 'MCP 서버, 비교해주면 어때?', description: 'MCP 서버 비교 보드' }

afterEach(() => {
  vi.unstubAllGlobals()
})

function stubNavigator(value: Partial<Navigator>) {
  vi.stubGlobal('navigator', { ...navigator, ...value })
}

describe('shareIdea', () => {
  it('공유 시트에 제목·한 줄 설명·링크를 넘긴다', async () => {
    const share = vi.fn().mockResolvedValue(undefined)
    stubNavigator({ share })

    await expect(shareIdea(content)).resolves.toBe('shared')
    expect(share).toHaveBeenCalledWith({
      title: content.title,
      text: `${content.title}\n${content.description}`,
      url: SHARE_LINK,
    })
  })

  it('사용자가 공유 시트를 닫으면 cancelled', async () => {
    const share = vi.fn().mockRejectedValue(new DOMException('닫음', 'AbortError'))
    stubNavigator({ share })

    await expect(shareIdea(content)).resolves.toBe('cancelled')
  })

  it('공유 시트가 없으면 문구와 링크를 복사한다', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    stubNavigator({ share: undefined, clipboard: { writeText } as unknown as Clipboard })

    await expect(shareIdea(content)).resolves.toBe('copied')
    expect(writeText).toHaveBeenCalledWith(
      `${content.title}\n${content.description}\n${SHARE_LINK}`,
    )
  })

  it('제목과 설명이 같으면 한 번만 넣는다', async () => {
    const share = vi.fn().mockResolvedValue(undefined)
    stubNavigator({ share })

    await shareIdea({ title: '같은 문장', description: '같은 문장' })
    expect(share).toHaveBeenCalledWith(expect.objectContaining({ text: '같은 문장' }))
  })
})
