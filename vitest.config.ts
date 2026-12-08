import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

/**
 * 단위·컴포넌트 테스트 설정.
 *
 * vite.config.ts 를 그대로 쓰지 않는 이유: tanstackStart 플러그인은 프리렌더·SSR 빌드용이라
 * 테스트에서는 필요 없고 느리기만 하다. 테스트는 React 플러그인과 경로 별칭만 있으면 된다.
 * E2E(실제 빌드 결과 확인)는 playwright.config.ts 에서 따로 한다.
 */
export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    // 테스트마다 mock 상태를 초기화해서 서로 영향을 주지 않게 한다
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      // 전체 % 대신 계산·변환 로직만 본다. 숫자 맞추기용 테스트가 생기는 걸 막기 위해서다.
      include: ['src/features/**/lib/**'],
      reporter: ['text', 'html'],
    },
  },
})
