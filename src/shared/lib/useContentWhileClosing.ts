import { useState } from 'react'

/**
 * 닫히는 동안(fade-out) 내용이 먼저 바뀌거나 비지 않게, 열려 있을 때 보여 준 값을 붙잡아 둔다.
 * 예: 닫으면서 제목을 null로 지우면 상자보다 제목이 먼저 사라져 보인다.
 */
export function useContentWhileClosing<T>(open: boolean, value: T): T {
  const [shown, setShown] = useState(value)
  if (open && shown !== value) setShown(value)
  return open ? value : shown
}
