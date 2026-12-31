import { useState } from 'react'
import { act, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { Toast } from './Toast'

function Demo() {
  const [toast, setToast] = useState<string | null>(null)
  return (
    <>
      <button type="button" onClick={() => setToast('보관함에 저장했어요')}>
        저장
      </button>
      <Toast message={toast} onClose={() => setToast(null)} />
    </>
  )
}

describe('Toast', () => {
  beforeEach(() => {
    // Radix Toast가 시간을 재는 setTimeout만 가짜로 바꾼다
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  })
  afterEach(() => vi.useRealTimers())

  it('문구를 띄우고 튀어 오른 뒤 1초 머물다 닫는다', () => {
    renderWithProviders(<Demo />)

    act(() => {
      screen.getByRole('button', { name: '저장' }).click()
    })
    expect(screen.getByText('보관함에 저장했어요')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(1500)
    })
    expect(screen.queryByText('보관함에 저장했어요')).not.toBeInTheDocument()
  })
})
