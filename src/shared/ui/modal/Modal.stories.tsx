import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Button } from '../button/Button'
import { ConfirmModal, Modal, ModalActions, ModalClose, ModalContent, NoticeModal } from './Modal'

const meta = {
  title: 'shared/ui/Modal',
  component: ConfirmModal,
  // 모달은 화면 전체를 덮으므로 Docs 페이지에서는 스토리마다 별도 틀(iframe)에 띄운다
  parameters: { docs: { story: { inline: false, height: '360px' } } },
  args: {
    open: true,
    onOpenChange: fn(),
    title: '아이디어 삭제',
    description: '선택한 아이디어를 삭제할까요?',
    cancelLabel: '취소',
    confirmLabel: '확인',
    onConfirm: fn(),
  },
  argTypes: {
    title: { control: 'text' },
    description: { control: 'text' },
  },
  render: function Render(args) {
    const [open, setOpen] = useState(args.open)
    const [synced, setSynced] = useState(args.open)
    if (synced !== args.open) {
      setSynced(args.open)
      setOpen(args.open)
    }
    return (
      <>
        <Button fullWidth={false} variant="outline" onClick={() => setOpen(true)}>
          모달 열기
        </Button>
        <ConfirmModal
          {...args}
          open={open}
          onOpenChange={(next) => {
            setOpen(next)
            args.onOpenChange(next)
          }}
        />
      </>
    )
  },
} satisfies Meta<typeof ConfirmModal>

export default meta
type Story = StoryObj<typeof meta>

/** 피그마 03. Modal — Controls에서 제목·설명·버튼 글자를 바꿔 보세요. */
export const Playground: Story = { name: '직접 바꿔 보기' }

export const WithoutDescription: Story = {
  name: '설명 없음',
  args: { description: undefined, title: '로그아웃할까요?' },
}

/** 열기 → 취소로 닫기 동작 확인 */
export const OpenAndCancel: Story = {
  name: '열고 취소하기 (동작 테스트)',
  args: { open: false },
  play: async ({ canvasElement, args }) => {
    const body = within(canvasElement.ownerDocument.body)
    await userEvent.click(within(canvasElement).getByRole('button', { name: '모달 열기' }))
    await expect(await body.findByRole('dialog', { name: '아이디어 삭제' })).toBeVisible()
    await userEvent.click(body.getByRole('button', { name: '취소' }))
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
    await expect(args.onConfirm).not.toHaveBeenCalled()
  },
}

/** 버튼이 하나뿐이거나 순서가 다르면 조각(Modal·ModalContent·ModalActions)을 직접 조합한다. */
export const Custom: Story = {
  name: '직접 조합하기',
  render: () => (
    <Modal defaultOpen>
      <ModalContent title="저장했어요" description="보관함에서 다시 볼 수 있어요.">
        <ModalActions>
          <ModalClose asChild>
            <Button variant="black" size="medium">
              확인
            </Button>
          </ModalClose>
        </ModalActions>
      </ModalContent>
    </Modal>
  ),
}

/** 보관함 삭제 뒤 '삭제되었습니다.' — 버튼 없이 3초 뒤 저절로 닫힌다 */
export const Notice: Story = {
  name: '알림 (저절로 닫힘)',
  render: function Render() {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>알림 띄우기</Button>
        <NoticeModal open={open} onOpenChange={setOpen} title="삭제되었습니다." />
      </>
    )
  },
}
