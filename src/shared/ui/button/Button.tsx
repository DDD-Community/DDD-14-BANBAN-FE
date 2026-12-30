import type { ComponentProps } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/shared/lib/cn'
import { Icon, type IconName } from '../icon/Icon'

/**
 * 피그마 Button Large(56px)·Button Medium(48px).
 * 화면에서는 대부분 부모 너비를 꽉 채우므로 기본값이 fullWidth다. 글자만큼만 차지하려면 fullWidth={false}.
 * 누르는 동안에는 피그마 Pressed 색으로 바뀐다. Hover·Focus 시안은 없어서 키보드 포커스 링만 더했다.
 * Disabled는 variant와 상관없이 같은 회색이라 disabled 속성으로 처리한다.
 * 소셜 로그인: 카카오 variant="kakao", 네이버 variant="naver", 애플 variant="black", 구글 variant="outline" + 같은 이름의 leftIcon.
 * 네이버·애플·구글 버튼은 아직 시안이 없어 각 회사 로그인 가이드 색을 따랐다. 시안이 나오면 맞춘다.
 */
const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 px-5 py-3.5 text-button whitespace-nowrap',
    'outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2',
    'disabled:cursor-not-allowed disabled:border-transparent disabled:bg-gray-100 disabled:text-fg-disabled disabled:brightness-100',
  ],
  {
    variants: {
      variant: {
        primary: 'bg-lime text-fg-primary active:bg-lime-200',
        black: 'bg-gray-900 text-fg-white active:bg-gray-700',
        tertiary: 'bg-gray-200 text-fg-tertiary active:bg-gray-300',
        outline: 'border border-gray-300 bg-real-white text-fg-primary active:bg-gray-100',
        // 피그마 kakao Pressed는 노랑 위에 검정 8%를 덮은 색이다
        kakao: 'bg-kakao text-fg-primary active:brightness-92',
        naver: 'bg-naver text-real-white active:brightness-92',
      },
      size: {
        large: 'h-14 rounded-2xl',
        medium: 'h-12 rounded-xl',
      },
      fullWidth: {
        true: 'w-full',
        false: 'w-auto',
      },
    },
    defaultVariants: { variant: 'primary', size: 'large', fullWidth: true },
  },
)

interface ButtonProps extends ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  /** 라벨 왼쪽 아이콘 이름. 색은 버튼 글자 색을 따라간다. 예: leftIcon="kakao-talk" */
  leftIcon?: IconName
  /** 라벨 오른쪽 아이콘 이름 */
  rightIcon?: IconName
  /** 링크처럼 다른 요소로 렌더할 때 사용. 자식 요소 하나에 버튼 스타일을 입힌다 */
  asChild?: boolean
}

export function Button({
  variant,
  size,
  fullWidth,
  leftIcon,
  rightIcon,
  asChild = false,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size, fullWidth }), className)

  if (asChild) {
    return (
      <Slot className={classes} {...props}>
        {children}
      </Slot>
    )
  }

  return (
    <button type={type} className={classes} {...props}>
      {leftIcon && <Icon name={leftIcon} />}
      {children}
      {rightIcon && <Icon name={rightIcon} />}
    </button>
  )
}
