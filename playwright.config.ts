import { defineConfig, devices } from '@playwright/test'

const PORT = 4173
const MOCK_PORT = 4174
const isCI = Boolean(process.env.CI)

/**
 * E2E 테스트 설정.
 *
 * 공개 페이지는 웹 빌드 결과에서 프리렌더된 HTML을 확인한다.
 * 홈·상세·보관함은 MSW를 켠 개발 서버에서 검증한다.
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
    ...[
      { name: 'chromium', use: devices['Desktop Chrome'] },
      { name: 'mobile-safari', use: devices['iPhone 15'] },
    ].flatMap(({ name, use }) => [
      { name, use, testIgnore: ['core-flow.spec.ts', 'account.spec.ts'] },
      {
        name: `${name}-mock`,
        use: { ...use, baseURL: `http://localhost:${MOCK_PORT}` },
        testMatch: ['core-flow.spec.ts', 'account.spec.ts'],
      },
    ]),
  ],
  webServer: [
    {
      command: `pnpm build && pnpm preview --port ${PORT} --strictPort`,
      url: `http://localhost:${PORT}`,
      // 로컬에서 이미 띄워 둔 서버가 있으면 다시 빌드하지 않고 그대로 쓴다
      reuseExistingServer: !isCI,
      timeout: 120_000,
    },
    {
      command: `pnpm dev:mock --port ${MOCK_PORT} --strictPort`,
      url: `http://localhost:${MOCK_PORT}`,
      reuseExistingServer: !isCI,
      timeout: 120_000,
    },
  ],
})
