import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Button } from '../button/Button'
import { Modal, ModalActions, ModalClose, ModalContent, ModalTrigger } from './Modal'

const meta = {
  title: 'shared/ui/Modal',
  component: Modal,
  args: { onOpenChange: fn() },
} satisfies Meta<typeof Modal>

export default meta
type Story = StoryObj<typeof meta>

function DeleteIdea({ onConfirm }: { onConfirm?: () => void }) {
  return (
    <ModalContent title="아이디어 삭제" description="선택한 아이디어를 삭제할까요?">
      <ModalActions>
        <ModalClose asChild>
          <Button variant="tertiary" size="medium" className="flex-1">
            취소
          </Button>
        </ModalClose>
        <ModalClose asChild>
          <Button variant="black" size="medium" className="flex-1" onClick={onConfirm}>
            확인
          </Button>
        </ModalClose>
      </ModalActions>
    </ModalContent>
  )
}

/** 피그마 03. Modal */
export const Open: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <Modal {...args}>
      <DeleteIdea />
    </Modal>
  ),
}

/** 열기 → 취소로 닫기 동작 확인 */
export const OpenAndCancel: Story = {
  render: (args) => (
    <Modal {...args}>
      <ModalTrigger asChild>
        <Button variant="outline">삭제</Button>
      </ModalTrigger>
      <DeleteIdea />
    </Modal>
  ),
  play: async ({ canvasElement, args }) => {
    const body = within(canvasElement.ownerDocument.body)
    await userEvent.click(within(canvasElement).getByRole('button', { name: '삭제' }))
    await expect(await body.findByRole('dialog', { name: '아이디어 삭제' })).toBeVisible()
    await userEvent.click(body.getByRole('button', { name: '취소' }))
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
  },
}
