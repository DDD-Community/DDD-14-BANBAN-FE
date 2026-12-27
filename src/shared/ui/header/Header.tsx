import type { ComponentProps, ElementType, ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { IconButton } from '../icon-button/IconButton'

interface HeaderProps extends Omit<ComponentProps<'header'>, 'title'> {
  title: ReactNode
  /** left: 뒤로 가기 옆에 제목(피그마 Default) / center: 가운데 제목(피그마 Middle Align) */
  align?: 'left' | 'center'
  /** 넘기면 왼쪽에 뒤로 가기 버튼을 보여 준다 */
  onBack?: () => void
  /** 왼쪽 버튼 모양. 카드뉴스 넘겨보기처럼 화면을 닫는 경우 close(X) */
  backIcon?: 'back' | 'close'
  /** 뒤로 가기 대신 왼쪽에 둘 것(홈의 메뉴 버튼). onBack과 같이 쓰지 않는다 */
  leading?: ReactNode
  /** 오른쪽 영역. HeaderTextButton·IconButton을 넣는다 */
  actions?: ReactNode
  /** 제목 태그. 한 화면에 h1이 이미 있으면 바꾼다 */
  titleAs?: ElementType
}

/** 피그마 Header — 높이 40px, 왼쪽 여백 16px·오른쪽 20px. */
export function Header({
  title,
  align = 'left',
  onBack,
  backIcon = 'back',
  leading,
  actions,
  titleAs: Title = 'h1',
  className,
  ...props
}: HeaderProps) {
  const left = onBack ? (
    <IconButton
      icon={backIcon === 'close' ? 'close' : 'chevron-backward'}
      label={backIcon === 'close' ? '닫기' : '뒤로 가기'}
      onClick={onBack}
    />
  ) : (
    leading
  )

  if (align === 'center') {
    return (
      <header
        className={cn('grid h-10 grid-cols-[1fr_auto_1fr] items-center pr-5 pl-4', className)}
        {...props}
      >
        <div className="flex justify-start">{left}</div>
        <Title className="truncate text-center text-head-3 text-fg-primary">{title}</Title>
        <div className="flex items-center justify-end gap-4">{actions}</div>
      </header>
    )
  }

  return (
    <header className={cn('flex h-10 items-center pr-5 pl-4', className)} {...props}>
      {left}
      <Title className="min-w-0 flex-1 truncate text-head-3 text-fg-primary">{title}</Title>
      {actions && <div className="flex shrink-0 items-center gap-4">{actions}</div>}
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
