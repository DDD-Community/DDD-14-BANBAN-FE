import { cn } from '@/shared/lib/cn'

export interface Step {
  title: string
  description: string
}

/**
 * 피그마 Step / StepList — 만들기 순서. 번호는 라임색 큰 숫자.
 * TODO(디자인 확인): 흰 배경 위 라임 숫자는 명도 대비가 낮다(약 1.2:1). 숫자는 장식이라 화면 낭독에서는 목록 순서로 대신한다.
 */
export function StepList({ steps, className }: { steps: Step[]; className?: string }) {
  return (
    <ol className={cn('flex flex-col gap-4 py-3', className)}>
      {steps.map((step, index) => (
        <li key={step.title} className="flex gap-3.5">
          <span
            aria-hidden
            className="flex h-[42px] w-6 shrink-0 items-center justify-center text-big text-lime"
          >
            {index + 1}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <p className="text-head-3 text-fg-primary">{step.title}</p>
            {step.description && (
              <p className="text-body-2 text-fg-secondary">{step.description}</p>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}
