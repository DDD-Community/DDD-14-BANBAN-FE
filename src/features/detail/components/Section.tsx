import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/icon/Icon'

interface DetailSectionProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** 작은 제목 (예: 사람들 반응) */
  label: string
  /** 큰 제목 (예: “너무 많아서 못 고름”). 없으면 작은 제목만 보여 준다 */
  title?: ReactNode
  /** 제목 아래 간격(px). 피그마 섹션마다 10·22로 다르다 */
  gap?: 10 | 22
}

/** 피그마 Section/WhyNow·Reactions·HowToBuild 공통 틀 — 좌우 20, 위아래 24 여백. */
export function DetailSection({
  label,
  title,
  gap = 10,
  className,
  children,
  ...props
}: DetailSectionProps) {
  return (
    <section
      className={cn('flex flex-col px-5 py-6', gap === 22 ? 'gap-[22px]' : 'gap-2.5', className)}
      {...props}
    >
      {title ? (
        <hgroup className="flex flex-col gap-2.5 text-fg-primary">
          <p className="text-head-3">{label}</p>
          <h2 className="text-head-2-b">{title}</h2>
        </hgroup>
      ) : (
        <h2 className="text-head-3 text-fg-secondary">{label}</h2>
      )}
      {children}
    </section>
  )
}

/** 피그마 SectionGap — 섹션 사이 8px 회색 띠. */
export function SectionGap() {
  return <hr className="h-2 border-0 bg-line-default" />
}

/** 피그마 Target — '누구를 위한' 상자. */
export function TargetBox({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5 rounded-xl bg-gray-100 px-4 py-3.5">
      <p className="text-body-2 text-fg-tertiary">누구를 위한</p>
      <p className="text-body-2-b font-semibold text-fg-secondary">{children}</p>
    </div>
  )
}

/** 피그마 Button/MorePosts — '관련 글 n개 더 보기'. */
export function MoreButton({
  className,
  children,
  type = 'button',
  ...props
}: ComponentProps<'button'>) {
  return (
    <button
      type={type}
      className={cn(
        'flex items-center gap-0.5 self-start rounded-md border border-gray-700 bg-real-white px-3 py-2.5 text-body-2-b font-semibold text-gray-600',
        'outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2',
        className,
      )}
      {...props}
    >
      {children}
      <Icon name="chevron-right-small" size={14} className="text-fg-tertiary" />
    </button>
  )
}
