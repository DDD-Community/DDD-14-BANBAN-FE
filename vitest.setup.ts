import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// 테스트가 끝날 때마다 렌더한 화면을 지워서 다음 테스트에 남지 않게 한다
afterEach(() => {
  cleanup()
})
