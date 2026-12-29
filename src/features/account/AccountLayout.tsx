import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
export function AccountLayout({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <main
      className={cn(
        'mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-real-white pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]',
        className,
      )}
    >
      {children}
    </main>
  )
}
export function FormFooter({ children }: { children: ReactNode }) {
  return <div className="mt-auto grid gap-2 px-5 pt-6 pb-8">{children}</div>
}
