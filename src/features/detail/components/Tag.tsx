import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/cn'

/** 피그마 insight card/Tag/Keyword — 키워드(#MCP)·카테고리(개발 / AI도구) 표시. 누를 수 없는 표시용이다. */
export function Tag({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-lg bg-[rgb(240_240_240/0.8)] px-2.5 py-2 text-body-3 text-real-black',
        className,
      )}
      {...props}
    />
  )
}
