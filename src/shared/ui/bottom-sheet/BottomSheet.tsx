import { useState, type ComponentProps, type ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Slot } from '@radix-ui/react-slot'
import { cn } from '@/shared/lib/cn'
import { useVerticalDrag } from '@/shared/lib/useVerticalDrag'

/** 이만큼 내리거나(px) 이보다 빨리 튕기면(px/ms) 닫는다 */
const CLOSE_DISTANCE = 80
const CLOSE_VELOCITY = 0.5

interface BottomSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  /** 시안에 제목이 없는 메뉴 시트. 제목은 스크린 리더에만 읽힌다 */
  hideTitle?: boolean
  children: ReactNode
}

/**
 * 피그마 Bottom Sheet — 아래에서 올라오는 창(참고한 글, 댓글 메뉴, 신고 이유).
 * 바깥을 누르거나 아래로 내리면 닫힌다. 포커스 가두기·Esc·스크롤 잠금은 Radix Dialog가 처리한다.
 * 안에 따로 끄는 요소(시간 휠 등)가 있으면 그 요소에 data-sheet-no-drag를 준다.
 *
 * @example
 * <BottomSheet open={open} onOpenChange={setOpen} title="참고한 글 3">
 *   <SheetRow onClick={openArticle}>…</SheetRow>
 *   <SheetClose asChild><Button variant="tertiary" size="medium">닫기</Button></SheetClose>
 * </BottomSheet>
 */
export function BottomSheet({ open, onOpenChange, ...panel }: BottomSheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        {/* 피그마 Dim — 검정 40% */}
        <Dialog.Overlay className="fixed inset-0 z-50 bg-real-black/40 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in motion-reduce:animate-none" />
        <SheetPanel {...panel} onClose={() => onOpenChange(false)} />
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export const SheetClose = Dialog.Close

function SheetPanel({
  title,
  hideTitle = false,
  children,
  onClose,
}: Pick<BottomSheetProps, 'title' | 'hideTitle' | 'children'> & { onClose: () => void }) {
  const [dragY, setDragY] = useState(0)
  const [dragging, setDragging] = useState(false)
  const drag = useVerticalDrag({
    ignore: (target) => target.closest('[data-sheet-no-drag]') !== null,
    onDrag: (dy) => {
      setDragging(true)
      setDragY(Math.max(dy, 0))
    },
    onDragEnd: (dy, velocity) => {
      setDragging(false)
      // 닫을 때는 내린 자리에서 이어서 내려가도록 위치를 그대로 둔다
      if (dy > CLOSE_DISTANCE || velocity > CLOSE_VELOCITY) onClose()
      else setDragY(0)
    },
  })

  return (
    <Dialog.Content
      aria-describedby={undefined}
      // 첫 줄 대신 시트에 포커스를 둔다. 손가락으로 열었는데 첫 줄에 포커스 링이 생기지 않게 한다
      onOpenAutoFocus={(event) => {
        event.preventDefault()
        if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus()
      }}
      className="fixed inset-x-[9px] bottom-6 z-50 mx-auto max-w-[480px] touch-none outline-none data-[state=closed]:animate-sheet-out data-[state=open]:animate-sheet-in motion-reduce:animate-none"
      {...drag}
    >
      <div
        className={cn(
          'rounded-3xl bg-real-white',
          !dragging && 'transition-[translate] duration-200 ease-out',
        )}
        style={{ translate: `0 ${dragY}px` }}
      >
        <div aria-hidden className="flex h-6 justify-center pt-2">
          <span className="h-1 w-11 rounded-full bg-gray-300" />
        </div>
        <div className="flex flex-col p-5">
          <Dialog.Title className={hideTitle ? 'sr-only' : 'px-3 py-5 text-head-2 text-fg-primary'}>
            {title}
          </Dialog.Title>
          {children}
        </div>
      </div>
    </Dialog.Content>
  )
}

/** 시트 안의 한 줄(높이 64px). 링크·라디오처럼 다른 요소로 그릴 때는 asChild를 쓴다 */
export function SheetRow({
  asChild = false,
  className,
  ...props
}: ComponentProps<'button'> & { asChild?: boolean }) {
  const Row = asChild ? Slot : 'button'
  return (
    <Row
      {...(asChild ? {} : { type: 'button' as const })}
      className={cn(
        'flex w-full items-center gap-3 rounded-lg px-3 py-5 text-left text-head-3 text-fg-primary outline-none',
        'focus-visible:ring-2 focus-visible:ring-gray-900 active:bg-gray-50',
        className,
      )}
      {...props}
    />
  )
}
