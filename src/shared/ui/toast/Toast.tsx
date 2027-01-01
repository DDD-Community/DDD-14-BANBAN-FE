import * as ToastPrimitive from '@radix-ui/react-toast'
import { cn } from '@/shared/lib/cn'
import { useContentWhileClosing } from '@/shared/lib/useContentWhileClosing'
import { CheckCircle } from '../check-circle/CheckCircle'

/** 화면 안쪽에서 토스트를 띄울 때 넘기는 함수 모양 */
export type Notify = (message: string, failed?: boolean) => void

interface ToastProps {
  /** 보여 줄 문구. null이면 닫힌 상태 */
  message: string | null
  /** 시간이 지나거나 사용자가 닫으면 부른다. 보통 message를 null로 되돌린다 */
  onClose: () => void
  /** 실패를 알릴 때 true. 완료를 뜻하는 체크를 뺀다 */
  failed?: boolean
  /** 문구 뒤에 붙는 밑줄 버튼. 예: 저장 직후의 '취소'. 누를 시간이 있게 duration도 늘린다 */
  action?: { label: string; onClick: () => void }
  /** 떠 있는 시간(ms). 피그마 proto-toast-bounce: 튀어 오르는 0.5초 + 머무름 1초 */
  duration?: number
  /** 위치 조정용. 기본은 상세 하단 버튼 위(피그마 기준 43px 위) */
  className?: string
}

/**
 * 피그마 Toast — 화면 아래에 잠깐 떴다 사라지는 안내 (예: '보관함에 저장했어요').
 * 검정 상자(모서리 16px) 안에 라임 원형 체크(CheckCircle)와 문구가 들어간다.
 * 스크린 리더 안내, 일정 시간 뒤 닫기, 밀어서 닫기는 Radix Toast가 처리한다.
 *
 * @example
 * const [toast, setToast] = useState<string | null>(null)
 * <Toast message={toast} onClose={() => setToast(null)} />
 * setToast('보관함에 저장했어요')
 */
export function Toast({
  message,
  onClose,
  failed = false,
  action,
  duration = 1500,
  className,
}: ToastProps) {
  const open = message !== null
  const shownMessage = useContentWhileClosing(open, message)
  const shownFailed = useContentWhileClosing(open, failed)
  const shownAction = useContentWhileClosing(open, action ?? null)

  return (
    <ToastPrimitive.Provider duration={duration} swipeDirection="down">
      <ToastPrimitive.Root
        // 같은 문구를 연달아 띄워도 다시 나타나도록 문구가 바뀔 때마다 새로 그린다
        key={shownMessage ?? 'closed'}
        open={open}
        onOpenChange={(next) => !next && onClose()}
        // 포커스가 들어오면 Radix가 닫는 시간을 멈춘다. 손으로 누른 안내가 계속 떠 있지 않게 막는다
        onMouseDown={(event) => event.preventDefault()}
        className={cn(
          'pointer-events-auto flex items-center gap-2 rounded-2xl bg-black py-4 pr-6 text-head-3 whitespace-nowrap text-fg-white drop-shadow-[2px_4px_2px_rgb(0_0_0/0.08)]',
          'data-[state=closed]:animate-toast-out data-[state=open]:animate-toast-in motion-reduce:animate-none',
          shownFailed ? 'pl-6' : 'pl-5',
        )}
      >
        {!shownFailed && <CheckCircle checked size={20} />}
        <ToastPrimitive.Title>{shownMessage}</ToastPrimitive.Title>
        {shownAction && (
          <button
            type="button"
            onClick={shownAction.onClick}
            className="relative rounded-sm text-body-1 underline underline-offset-4 outline-none before:absolute before:-inset-3 before:content-[''] focus-visible:ring-2 focus-visible:ring-real-white"
          >
            {shownAction.label}
          </button>
        )}
      </ToastPrimitive.Root>
      <ToastPrimitive.Viewport
        className={cn(
          // 안내 양옆의 빈 곳이 뒤에 있는 버튼을 막지 않게 한다
          'pointer-events-none fixed inset-x-0 bottom-[calc(109px+max(20px,env(safe-area-inset-bottom)))] z-50 flex justify-center outline-none',
          className,
        )}
      />
    </ToastPrimitive.Provider>
  )
}
