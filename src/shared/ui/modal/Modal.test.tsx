import { act, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { Button } from '../button/Button'
import {
  ConfirmModal,
  Modal,
  ModalActions,
  ModalClose,
  ModalContent,
  ModalTrigger,
  NoticeModal,
} from './Modal'

function DeleteModal({ onConfirm }: { onConfirm: () => void }) {
  return (
    <Modal>
      <ModalTrigger asChild>
        <Button>삭제</Button>
      </ModalTrigger>
      <ModalContent title="아이디어 삭제" description="선택한 아이디어를 삭제할까요?">
        <ModalActions>
          <ModalClose asChild>
            <Button variant="tertiary">취소</Button>
          </ModalClose>
          <ModalClose asChild>
            <Button variant="black" onClick={onConfirm}>
              확인
            </Button>
          </ModalClose>
        </ModalActions>
      </ModalContent>
    </Modal>
  )
}

describe('Modal', () => {
  it('제목과 설명이 대화상자 이름·설명으로 연결된다', async () => {
    const { user } = renderWithProviders(<DeleteModal onConfirm={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: '삭제' }))

    const dialog = screen.getByRole('dialog', { name: '아이디어 삭제' })
    expect(dialog).toHaveAccessibleDescription('선택한 아이디어를 삭제할까요?')
  })

  it('확인을 누르면 onConfirm이 실행되고 닫힌다', async () => {
    const onConfirm = vi.fn()
    const { user } = renderWithProviders(<DeleteModal onConfirm={onConfirm} />)

    await user.click(screen.getByRole('button', { name: '삭제' }))
    await user.click(screen.getByRole('button', { name: '확인' }))

    expect(onConfirm).toHaveBeenCalledOnce()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('Esc로 닫힌다', async () => {
    const { user } = renderWithProviders(<DeleteModal onConfirm={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: '삭제' }))
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('ConfirmModal', () => {
  it('기본 버튼 글자는 취소·확인이고, 확인을 누르면 onConfirm 후 닫기를 알린다', async () => {
    const onConfirm = vi.fn()
    const onOpenChange = vi.fn()
    const { user } = renderWithProviders(
      <ConfirmModal open onOpenChange={onOpenChange} title="아이디어 삭제" onConfirm={onConfirm} />,
    )

    expect(screen.getByRole('button', { name: '취소' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '확인' }))

    expect(onConfirm).toHaveBeenCalledOnce()
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})

describe('NoticeModal', () => {
  it('문구를 보여 주고 정한 시간이 지나면 닫힌다', () => {
    vi.useFakeTimers()
    const onOpenChange = vi.fn()
    renderWithProviders(<NoticeModal open onOpenChange={onOpenChange} title="삭제되었습니다." />)

    expect(screen.getByRole('dialog', { name: '삭제되었습니다.' })).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(onOpenChange).toHaveBeenCalledWith(false)
    vi.useRealTimers()
  })
})
