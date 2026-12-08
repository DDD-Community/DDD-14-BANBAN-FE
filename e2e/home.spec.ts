import { expect, test } from '@playwright/test'

test('첫 화면이 열리고 제목이 보인다', async ({ page }) => {
  await page.goto('/')

  await expect(page).toHaveTitle('반반')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('첫 화면 HTML이 미리 렌더되어 있어서 JS 없이도 내용이 있다', async ({ request }) => {
  const response = await request.get('/')
  const html = await response.text()

  expect(response.ok()).toBe(true)
  expect(html).toMatch(/<h1[\s>]/)
})
