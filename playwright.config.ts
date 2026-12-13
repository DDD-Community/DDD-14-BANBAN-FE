import { defineConfig, devices } from '@playwright/test'

const PORT = 4173
const isCI = Boolean(process.env.CI)

/**
 * E2E 테스트 설정.
 *
 * 홈은 실제 웹 빌드(pnpm build → vite preview), 모의 계정 흐름은 별도의 MSW 개발 서버에서 확인한다.
 * 그래야 프리렌더된 HTML·메타 태그까지 사용자가 받는 그대로 검증할 수 있다.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  // 실수로 남긴 test.only 가 CI에서 다른 테스트를 건너뛰게 하지 않도록 막는다
  forbidOnly: isCI,
  // 네트워크 등 일시적인 실패를 줄이기 위해 CI에서만 2번까지 재시도한다
  retries: isCI ? 2 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    // 재시도할 때만 trace를 남겨서 저장 용량을 아낀다
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // 앱(iOS WebView)과 같은 WebKit 엔진으로 모바일 화면을 확인한다
    { name: 'mobile-safari', use: { ...devices['iPhone 15'] } },
  ],
  webServer: [
    {
      // 인증이 필요한 실제 보관함과 분리해 기존 예시 카드 저장 흐름을 검증한다.
      command: `pnpm build --mode mock && pnpm preview --port ${PORT} --strictPort`,
      url: `http://localhost:${PORT}`,
      // 로컬에서 이미 띄워 둔 서버가 있으면 다시 빌드하지 않고 그대로 쓴다
      reuseExistingServer: !isCI,
      timeout: 120_000,
    },
    {
      command: 'pnpm dev:mock --port 4174 --strictPort',
      url: 'http://localhost:4174',
      reuseExistingServer: !isCI,
      timeout: 120_000,
    },
  ],
})
