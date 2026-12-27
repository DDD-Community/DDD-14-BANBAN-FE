import { useState } from 'react'
import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { Button } from '../button/Button'
import { BottomSheet, SheetClose, SheetRow } from './BottomSheet'

function Demo({ onReport = () => {} }: { onReport?: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        더보기
      </button>
      <BottomSheet open={open} onOpenChange={setOpen} title="댓글 메뉴" hideTitle>
        <SheetRow onClick={onReport}>신고하기</SheetRow>
        <SheetClose asChild>
          <Button variant="tertiary" size="medium">
            닫기
          </Button>
        </SheetClose>
      </BottomSheet>
    </>
  )
}

/** 시트를 dy만큼 끌어내리고, 튕기기로 보지 않게 잠깐 멈췄다가 손을 뗀다 */
function dragDown(target: Element, dy: number) {
  const touch = (clientY: number) => {
    const point = [{ clientX: 0, clientY }]
    return { touches: point, changedTouches: point }
  }
  fireEvent.touchStart(target, touch(100))
  fireEvent.touchMove(target, touch(100 + dy))
  const end = new TouchEvent('touchend', { bubbles: true, cancelable: true })
  Object.defineProperty(end, 'timeStamp', { value: Number.MAX_SAFE_INTEGER })
  fireEvent(target, end)
}

describe('BottomSheet', () => {
  it('제목을 숨겨도 대화상자 이름으로 읽힌다', async () => {
    const { user } = renderWithProviders(<Demo />)

    await user.click(screen.getByRole('button', { name: '더보기' }))

    expect(screen.getByRole('dialog', { name: '댓글 메뉴' })).toBeInTheDocument()
  })

  it('닫기 버튼을 누르면 닫힌다', async () => {
    const { user } = renderWithProviders(<Demo />)

    await user.click(screen.getByRole('button', { name: '더보기' }))
    await user.click(screen.getByRole('button', { name: '닫기' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('아래로 충분히 내리면 닫히고, 조금 내리면 그대로 있다', async () => {
    const { user } = renderWithProviders(<Demo />)

    await user.click(screen.getByRole('button', { name: '더보기' }))
    dragDown(screen.getByRole('dialog'), 40)
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    dragDown(screen.getByRole('dialog'), 160)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('끌다가 줄 위에서 손을 떼도 그 줄이 눌리지 않는다', async () => {
    const onReport = vi.fn()
    const { user } = renderWithProviders(<Demo onReport={onReport} />)

    await user.click(screen.getByRole('button', { name: '더보기' }))
    const row = screen.getByRole('button', { name: '신고하기' })
    dragDown(row, 40)
    fireEvent.click(row)
    expect(onReport).not.toHaveBeenCalled()

    await user.click(row)
    expect(onReport).toHaveBeenCalledOnce()
  })
})
