import { useEffect, useState, type ComponentProps, type ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { cn } from '@/shared/lib/cn'
import { Button } from '../button/Button'

/**
 * 피그마 Modal — 제목·설명·버튼 두 개짜리 확인 창.
 * 포커스 가두기, Esc로 닫기, 스크롤 잠금은 Radix Dialog가 처리한다.
 *
 * @example
 * <Modal open={open} onOpenChange={setOpen}>
 *   <ModalContent title="아이디어 삭제" description="선택한 아이디어를 삭제할까요?">
 *     <ModalActions>
 *       <ModalClose asChild><Button variant="tertiary" size="medium" className="flex-1">취소</Button></ModalClose>
 *       <Button variant="black" size="medium" className="flex-1" onClick={remove}>확인</Button>
 *     </ModalActions>
 *   </ModalContent>
 * </Modal>
 */
export const Modal = Dialog.Root
export const ModalTrigger = Dialog.Trigger
export const ModalClose = Dialog.Close

interface ModalContentProps extends Omit<ComponentProps<typeof Dialog.Content>, 'title'> {
  title: ReactNode
  description?: ReactNode
  /** 피그마 modal(알림 물어보기)은 기본값, 피그마 Dialog(삭제·차단 확인)는 small */
  size?: 'medium' | 'small'
}

export function ModalContent({
  title,
  description,
  size = 'medium',
  className,
  children,
  ...props
}: ModalContentProps) {
  return (
    <Dialog.Portal>
      {/* 피그마 Dim — 검정 40% */}
      <Dialog.Overlay
        className={cn(
          'fixed inset-0 z-50 bg-real-black/40',
          'data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in motion-reduce:animate-none',
        )}
      />
      <Dialog.Content
        className={cn(
          'fixed top-1/2 left-1/2 z-50 flex w-[calc(100%-40px)] max-w-80 -translate-x-1/2 -translate-y-1/2 flex-col gap-5',
          'rounded-3xl bg-real-white px-5 pt-6 pb-5 outline-none',
          'data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in motion-reduce:animate-none',
          className,
        )}
        // 설명이 없을 때 Radix가 경고하지 않도록 aria-describedby를 비운다
        {...(description ? {} : { 'aria-describedby': undefined })}
        {...props}
      >
        <div className="flex flex-col items-center gap-1 text-center">
          <Dialog.Title
            className={cn(
              'w-full text-fg-primary',
              size === 'small' ? 'text-head-2-s' : 'text-head-2',
            )}
          >
            {title}
          </Dialog.Title>
          {description && (
            <Dialog.Description
              className={cn(
                'w-full text-fg-secondary',
                size === 'small' ? 'text-body-2' : 'text-body-1',
              )}
            >
              {description}
            </Dialog.Description>
          )}
        </div>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  )
}

/** 모달 하단 버튼 줄. 버튼에 flex-1을 주면 피그마처럼 반반 나뉜다. */
export function ModalActions({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('flex w-full items-center gap-2', className)} {...props} />
}

/**
 * 닫히는 동안(fade-out) 내용이 먼저 바뀌거나 비지 않게, 열려 있을 때 보여 준 값을 붙잡아 둔다.
 * 예: 닫으면서 제목을 null로 지우면 상자보다 제목이 먼저 사라져 보인다.
 */
function useContentWhileClosing<T>(open: boolean, value: T): T {
  const [shown, setShown] = useState(value)
  if (open && shown !== value) setShown(value)
  return open ? value : shown
}

interface ConfirmModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  /** 기본 '취소' */
  cancelLabel?: string
  /** 기본 '확인' */
  confirmLabel?: string
  /** 확인을 누르면 실행하고 창을 닫는다 */
  onConfirm: () => void
}

/**
 * 피그마 Dialog 그대로의 '취소 / 확인' 확인 창. 대부분의 경우 이것만 쓰면 된다.
 * 버튼 구성이 다르면 Modal·ModalContent·ModalActions를 직접 조합한다.
 *
 * @example
 * <ConfirmModal open={open} onOpenChange={setOpen} title="아이디어 삭제"
 *   description="선택한 아이디어를 삭제할까요?" onConfirm={remove} />
 */
export function ConfirmModal({
  open,
  onOpenChange,
  title,
  description,
  cancelLabel = '취소',
  confirmLabel = '확인',
  onConfirm,
}: ConfirmModalProps) {
  const shownTitle = useContentWhileClosing(open, title)
  const shownDescription = useContentWhileClosing(open, description)

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent size="small" title={shownTitle} description={shownDescription}>
        <ModalActions>
          <ModalClose asChild>
            <Button
              variant="tertiary"
              size="medium"
              className="flex-1 text-body-1 text-fg-secondary"
            >
              {cancelLabel}
            </Button>
          </ModalClose>
          <ModalClose asChild>
            <Button
              variant="black"
              size="medium"
              className="flex-1 text-head-3"
              onClick={onConfirm}
            >
              {confirmLabel}
            </Button>
          </ModalClose>
        </ModalActions>
      </ModalContent>
    </Modal>
  )
}

interface NoticeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  /** 저절로 닫히기까지의 시간(ms). 피그마 메모 기준 3초 */
  duration?: number
}

/**
 * 버튼 없이 문구만 잠깐 보여 주고 저절로 닫히는 창 (예: 보관함 '삭제되었습니다.').
 * 모양은 Modal과 같고 제목만 있다. 피그마 메모대로 3초 동안 떠 있다가 서서히 사라진다.
 * 바깥을 눌러도 닫히지 않게 해서 3초를 다 보여 준다(Esc로는 닫힌다).
 */
export function NoticeModal({ open, onOpenChange, title, duration = 3000 }: NoticeModalProps) {
  const shownTitle = useContentWhileClosing(open, title)

  useEffect(() => {
    if (!open) return
    const timer = setTimeout(() => onOpenChange(false), duration)
    return () => clearTimeout(timer)
  }, [open, duration, onOpenChange])

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent
        title={shownTitle}
        onInteractOutside={(event) => event.preventDefault()}
        // 열릴 때 확인 창의 버튼으로 돌아가려는 포커스 때문에 닫히지 않게 한다
        onOpenAutoFocus={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => event.preventDefault()}
      />
    </Modal>
  )
}
