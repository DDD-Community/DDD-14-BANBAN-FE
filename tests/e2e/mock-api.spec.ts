import { expect, test } from '@playwright/test'

test('홈에서 Mock API 오류가 발생한 뒤 정상 응답을 다시 받을 수 있다', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: '반반' })).toBeVisible()

  function fetchHealth(path: string) {
    return page.evaluate(async (url) => {
      const response = await fetch(url)
      const body: unknown = await response.json()
      return { status: response.status, body }
    }, path)
  }

  const healthy = { status: 200, body: { status: 'ok' } }
  // 프리렌더된 홈이 보인 후에도 브라우저의 MSW 등록은 진행 중일 수 있다.
  await expect(async () => {
    expect(await fetchHealth('/__mock/health')).toEqual(healthy)
  }).toPass({ timeout: 15_000 })

  expect(await fetchHealth('/__mock/health?scenario=error')).toEqual({
    status: 503,
    body: { error: 'MOCK_UNAVAILABLE' },
  })
  expect(await fetchHealth('/__mock/health')).toEqual(healthy)
})
