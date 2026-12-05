import type { ComponentProps, ReactNode } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/shared/lib/cn'

/**
 * 피그마 Button Large(56px)·Button Medium(48px).
 * 피그마의 Hover·Focus는 Default와 모양이 같아서 따로 두지 않고, 키보드 포커스 링만 더했다.
 * Disabled는 variant와 상관없이 같은 회색이라 disabled 속성으로 처리한다.
 */
export const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-button whitespace-nowrap',
    'outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2',
    'disabled:cursor-not-allowed disabled:border-transparent disabled:bg-gray-100 disabled:text-fg-disabled',
  ],
  {
    variants: {
      variant: {
        primary: 'bg-lime text-fg-primary',
        black: 'bg-gray-900 text-fg-white',
        tertiary: 'bg-gray-200 text-fg-tertiary',
        outline: 'border border-gray-300 bg-real-white text-fg-primary',
        kakao: 'bg-kakao text-fg-primary',
      },
      size: {
        large: 'h-14',
        medium: 'h-12',
      },
    },
    defaultVariants: { variant: 'primary', size: 'large' },
  },
)

interface ButtonProps extends ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  /** 라벨 왼쪽 아이콘(24px 영역). 예: <Icon name="kakao-talk" size={20} /> */
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  /** 링크처럼 다른 요소로 렌더할 때 사용. 자식 요소 하나에 버튼 스타일을 입힌다 */
  asChild?: boolean
}

export function Button({
  variant,
  size,
  leftIcon,
  rightIcon,
  asChild = false,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className)

  if (asChild) {
    return (
      <Slot className={classes} {...props}>
        {children}
      </Slot>
    )
  }

  return (
    <button type={type} className={classes} {...props}>
      {leftIcon && <IconSlot>{leftIcon}</IconSlot>}
      {children}
      {rightIcon && <IconSlot>{rightIcon}</IconSlot>}
    </button>
  )
}

function IconSlot({ children }: { children: ReactNode }) {
  return <span className="flex size-6 shrink-0 items-center justify-center">{children}</span>
}
