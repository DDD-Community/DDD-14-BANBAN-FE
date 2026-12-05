import type { ComponentProps } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/shared/lib/cn'

/**
 * 피그마 Chips — 작은 버튼·태그.
 * 기본은 버튼으로 렌더하고, 누를 수 없는 태그는 asChild로 <span> 등을 넘긴다.
 * translucent(피그마 'Opacity 50')는 이미지 위에 올리는 칩용이다.
 */
export const chipVariants = cva(
  [
    'inline-flex items-center justify-center rounded-lg px-3.5 py-2 text-chips whitespace-nowrap',
    'outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2',
    'disabled:cursor-not-allowed disabled:border-transparent disabled:bg-gray-100 disabled:text-fg-disabled',
  ],
  {
    variants: {
      variant: {
        primary: 'bg-lime text-fg-primary',
        black: 'bg-gray-900 text-fg-white',
        tertiary: 'bg-gray-200 text-fg-tertiary',
        outline: 'border border-gray-300 bg-gray-50 text-fg-primary',
        translucent: 'bg-real-white/50 text-fg-primary',
      },
    },
    defaultVariants: { variant: 'primary' },
  },
)

interface ChipProps extends ComponentProps<'button'>, VariantProps<typeof chipVariants> {
  asChild?: boolean
}

export function Chip({
  variant,
  asChild = false,
  className,
  type = 'button',
  ...props
}: ChipProps) {
  const classes = cn(chipVariants({ variant }), className)

  if (asChild) return <Slot className={classes} {...props} />
  return <button type={type} className={classes} {...props} />
}
