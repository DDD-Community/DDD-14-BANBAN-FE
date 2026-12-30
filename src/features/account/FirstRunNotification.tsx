import { useMutation, useQueryClient } from '@tanstack/react-query'
import { requestNotificationOptIn } from '@/shared/platform/notification-permission'
import { Button } from '@/shared/ui/button/Button'
import { Modal, ModalActions, ModalContent } from '@/shared/ui/modal/Modal'
import { permissionOptions, saveAccountPreferences } from './queries'

export function FirstRunNotification({ onDone }: { onDone: () => void }) {
  const client = useQueryClient()
  const save = useMutation({
    mutationFn: async () => {
      const notifications = await requestNotificationOptIn()
      await client.invalidateQueries({ queryKey: permissionOptions.queryKey })
      await saveAccountPreferences(client, { notifications })
    },
    onSuccess: onDone,
  })

  return (
    <Modal open>
      <ModalContent
        title="‘뜰각’에서 알림을 보내도 될까요?"
        description="알림 설정은 언제든지 변경할 수 있어요"
        onPointerDownOutside={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => {
          event.preventDefault()
          if (!save.isPending) onDone()
        }}
      >
        {save.isError && (
          <p role="alert" className="text-body-2">
            {save.error.message}
          </p>
        )}
        <ModalActions>
          <Button
            variant="tertiary"
            size="medium"
            className="flex-1"
            disabled={save.isPending}
            onClick={onDone}
          >
            허용 안 함
          </Button>
          <Button
            variant="black"
            size="medium"
            className="flex-1"
            disabled={save.isPending}
            onClick={() => save.mutate()}
          >
            허용
          </Button>
        </ModalActions>
      </ModalContent>
    </Modal>
  )
}
