import { useEffect, useRef, useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/icon/Icon'
import { formatRemaining } from '../lib/countdown'

interface NextIdeaCountdownProps {
  /** 다음 아이디어가 열리는 시각(ISO 8601) */
  target: string
  /** 0초가 되면 한 번 부른다. 새 아이디어를 다시 받을 때 쓴다 */
  onEnd?: () => void
  className?: string
}

/**
 * 피그마 홈 TimeRemaining — '다음 아이디어까지 23:12:40'.
 * 현재 시각은 마운트 후에만 읽는다. 첫 렌더는 자리만 잡아 두어 서버·클라이언트 결과가 같게 한다.
 */
export function NextIdeaCountdown({ target, onEnd, className }: NextIdeaCountdownProps) {
  const [now, setNow] = useState<number | null>(null)
  const onEndRef = useRef(onEnd)

  useEffect(() => {
    onEndRef.current = onEnd
  })

  useEffect(() => {
    const end = new Date(target).getTime()
    let ended = false
    const tick = () => {
      const current = Date.now()
      setNow(current)
      if (!ended && current >= end) {
        ended = true
        onEndRef.current?.()
      }
    }
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [target])

  const remaining = now === null ? null : formatRemaining(new Date(target).getTime() - now)

  return (
    <p className={cn('flex items-center gap-1 text-fg-primary', className)}>
      <Icon name="clock" />
      <span className="text-body-2">다음 아이디어까지</span>
      <time
        dateTime={target}
        className="min-w-[52px] text-chips tabular-nums"
        aria-label={remaining ? `${remaining} 남음` : undefined}
      >
        {remaining ?? '--:--:--'}
      </time>
    </p>
  )
}
