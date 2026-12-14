import type { ComponentProps, ElementType, ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { IconButton } from '../icon-button/IconButton'

interface HeaderProps extends Omit<ComponentProps<'header'>, 'title'> {
  title: ReactNode
  /** left: 뒤로 가기 옆에 제목(피그마 Default) / center: 가운데 제목(피그마 Middle Align) */
  align?: 'left' | 'center'
  /** 넘기면 뒤로 가기 버튼을 보여 준다 */
  onBack?: () => void
  /** 오른쪽 영역. HeaderTextButton·IconButton을 넣는다 */
  actions?: ReactNode
  /** 제목 태그. 한 화면에 h1이 이미 있으면 바꾼다 */
  titleAs?: ElementType
}

/** 피그마 Header — 높이 44px, 좌우 여백 16px. */
export function Header({
  title,
  align = 'left',
  onBack,
  actions,
  titleAs: Title = 'h1',
  className,
  ...props
}: HeaderProps) {
  const back = onBack && <IconButton icon="chevron-backward" label="뒤로 가기" onClick={onBack} />

  if (align === 'center') {
    return (
      <header
        className={cn('grid h-11 grid-cols-[1fr_auto_1fr] items-center px-4', className)}
        {...props}
      >
        <div className="flex justify-start">{back}</div>
        <Title className="truncate text-center text-head-3 text-fg-primary">{title}</Title>
        <div className="flex items-center justify-end gap-3">{actions}</div>
      </header>
    )
  }

  return (
    <header className={cn('flex h-11 items-center px-4', className)} {...props}>
      {back}
      <Title className="min-w-0 flex-1 truncate text-head-3 text-fg-primary">{title}</Title>
      {actions && <div className="flex shrink-0 items-center gap-3">{actions}</div>}
    </header>
  )
}

/** 헤더 오른쪽 글자 버튼(예: 보관함). */
export function HeaderTextButton({
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'>) {
  return (
    <button
      type={type}
      className={cn(
        'shrink-0 rounded-sm text-head-3 text-fg-primary outline-none focus-visible:ring-2 focus-visible:ring-gray-900',
        className,
      )}
      {...props}
    />
  )
}
