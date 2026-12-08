import { Button } from '@/shared/ui/button/Button'
import { Modal, ModalClose, ModalContent } from '@/shared/ui/modal/Modal'
export type InfoPage = '의견 보내기' | '이용약관' | '개인정보처리방침'
export function InfoDialog({ page, onClose }: { page: InfoPage | null; onClose: () => void }) {
  return (
    <Modal
      open={page !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <ModalContent
        title={page}
        description={
          page === '의견 보내기'
            ? '의견 접수 채널을 준비하고 있어요.'
            : '정식 문서를 준비하고 있어요.'
        }
      >
        <ModalClose asChild>
          <Button variant="black" size="medium">
            닫기
          </Button>
        </ModalClose>
      </ModalContent>
    </Modal>
  )
}
