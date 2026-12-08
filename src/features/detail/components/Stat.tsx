import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { Icon, type IconName } from '@/shared/ui/icon/Icon'

interface StatProps {
  label: string
  value: ReactNode
  icon: IconName
  className?: string
}

/** 피그마 Stat — 회색 상자 안 지표 하나 (예: 오늘 받은 별 2,300개). */
export function Stat({ label, value, icon, className }: StatProps) {
  return (
    <div className={cn('flex flex-col gap-2 rounded-lg bg-gray-100 px-4 py-3.5', className)}>
      <dt className="text-body-3 text-fg-secondary">{label}</dt>
      <dd className="flex items-center gap-2 text-head-3 text-fg-primary">
        <Icon name={icon} size={20} className="text-black" />
        {value}
      </dd>
    </div>
  )
}

/** 피그마 Stats — Stat 두 개를 반씩 나란히. */
export function Stats({ children, className }: { children: ReactNode; className?: string }) {
  return <dl className={cn('grid grid-cols-2 gap-2', className)}>{children}</dl>
}
