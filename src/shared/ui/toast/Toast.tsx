import * as ToastPrimitive from '@radix-ui/react-toast'
import { cn } from '@/shared/lib/cn'
import { CheckCircle } from '../check-circle/CheckCircle'

interface ToastProps {
  /** 보여 줄 문구. null이면 닫힌 상태 */
  message: string | null
  /** 시간이 지나거나 사용자가 닫으면 부른다. 보통 message를 null로 되돌린다 */
  onClose: () => void
  /** 떠 있는 시간(ms). 피그마 메모 기준 3초 */
  duration?: number
  /** 위치 조정용. 기본은 화면 아래 버튼 바로 위 */
  className?: string
}

/**
 * 피그마 Toast — 화면 아래에 잠깐 떴다 사라지는 안내 (예: '보관함에 저장했어요').
 * 검정 상자(모서리 8px) 안에 라임 원형 체크(CheckCircle)와 문구가 들어간다.
 * 스크린 리더 안내, 일정 시간 뒤 닫기, 밀어서 닫기는 Radix Toast가 처리한다.
 *
 * @example
 * const [toast, setToast] = useState<string | null>(null)
 * <Toast message={toast} onClose={() => setToast(null)} />
 * setToast('보관함에 저장했어요')
 */
export function Toast({ message, onClose, duration = 3000, className }: ToastProps) {
  return (
    <ToastPrimitive.Provider duration={duration} swipeDirection="down">
      <ToastPrimitive.Root
        // 같은 문구를 연달아 띄워도 다시 나타나도록 문구가 바뀔 때마다 새로 그린다
        key={message ?? 'closed'}
        open={message !== null}
        onOpenChange={(open) => !open && onClose()}
        className="flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-3 text-body-2 whitespace-nowrap text-fg-white"
      >
        <CheckCircle checked />
        <ToastPrimitive.Title>{message}</ToastPrimitive.Title>
      </ToastPrimitive.Root>
      <ToastPrimitive.Viewport
        className={cn(
          'fixed inset-x-0 bottom-[calc(92px+env(safe-area-inset-bottom))] z-50 flex justify-center outline-none',
          className,
        )}
      />
    </ToastPrimitive.Provider>
  )
}
