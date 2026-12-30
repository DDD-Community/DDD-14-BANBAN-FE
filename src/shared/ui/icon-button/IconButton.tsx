import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/cn'
import { Icon, type IconName } from '../icon/Icon'

interface IconButtonProps extends Omit<ComponentProps<'button'>, 'children'> {
  icon: IconName
  /** 스크린 리더가 읽을 버튼 이름. 아이콘만 있는 버튼이라 필수 */
  label: string
}

/**
 * 아이콘만 있는 버튼. 보이는 크기는 피그마대로 24px, 색은 icon/default(네이비)이고,
 * 손가락으로 누르기 쉽도록 눌리는 영역만 44px로 넓혔다.
 */
export function IconButton({ icon, label, className, type = 'button', ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(
        'relative inline-flex size-6 shrink-0 items-center justify-center rounded-sm text-navy',
        'before:absolute before:-inset-2.5 before:content-[""]',
        'outline-none focus-visible:ring-2 focus-visible:ring-gray-900',
        'disabled:text-fg-disabled',
        className,
      )}
      {...props}
    >
      <Icon name={icon} />
    </button>
  )
}
