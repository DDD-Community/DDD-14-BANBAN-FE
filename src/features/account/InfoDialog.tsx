import { Button } from '@/shared/ui/button/Button'
import { Modal, ModalClose, ModalContent } from '@/shared/ui/modal/Modal'
import type { InfoPage } from './useInfoPage'

const descriptions: Record<InfoPage, string> = {
  '의견 보내기': '의견 보내기 설문을 열지 못했어요. 잠시 후 다시 시도해 주세요.',
  이용약관: '이용약관을 열지 못했어요. 잠시 후 다시 시도해 주세요.',
  개인정보처리방침: '개인정보처리방침을 열지 못했어요. 잠시 후 다시 시도해 주세요.',
}

export function InfoDialog({ page, onClose }: { page: InfoPage | null; onClose: () => void }) {
  return (
    <Modal
      open={page !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <ModalContent title={page} description={page ? descriptions[page] : undefined}>
        <ModalClose asChild>
          <Button variant="black" size="medium">
            닫기
          </Button>
        </ModalClose>
      </ModalContent>
    </Modal>
  )
}
