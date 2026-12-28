import { useEffect, useEffectEvent, useState } from 'react'
import { msUntilTomorrowInSeoul, todayInSeoul } from './date'

/**
 * 한국 시간으로 오늘 날짜. 0시가 지나면 바뀐다.
 * 앱을 뒤에 두었다가 다음 날 다시 열면 타이머가 밀리므로, 화면이 다시 보일 때도 확인한다.
 */
export function useToday(onChange?: () => void) {
  const [today, setToday] = useState(() => todayInSeoul())
  const notify = useEffectEvent(() => onChange?.())

  useEffect(() => {
    const check = () => {
      const next = todayInSeoul()
      if (next === today) return
      setToday(next)
      notify()
    }
    const timer = setTimeout(check, msUntilTomorrowInSeoul())
    document.addEventListener('visibilitychange', check)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [today])

  return today
}
