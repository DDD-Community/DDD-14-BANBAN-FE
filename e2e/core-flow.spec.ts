import { expect, test, type Page } from '@playwright/test'

/**
 * 핵심 흐름: 홈 휠에서 고르기 → 상세 → 보관함.
 * 홈의 빈 결과·오류를 따로 재현하려고 /home에서 시작한다.
 * API 응답은 dev:mock의 예시 서버(shared/mocks/example-server.ts)가 준다.
 */
const selectedIdea = (page: Page) => page.getByRole('option', { selected: true })

test('휠에서 고른 아이디어를 상세로 열고, 돌아오면 그 자리에 있다', async ({ page }) => {
  await page.goto('/home')
  await expect(page.getByRole('heading', { name: '오늘의 뜰각은?' })).toBeVisible()
  await expect(page.getByRole('option')).toHaveCount(15)
  await expect(selectedIdea(page)).toContainText('특별관 비교 서비스')

  // 아래에 보이는 아이디어를 누르면 가운데로 온다
  await page.getByRole('option', { name: /중고 옷 시세 비교/ }).click()
  await expect(selectedIdea(page)).toContainText('중고 옷 시세 비교')
  await expect(page.getByText('무신사 유즈드는 옷을 사고파는 중고 거래 서비스예요.')).toBeVisible()

  await page.getByRole('link', { name: '아이디어 보기' }).click()
  await expect(page).toHaveURL(/\/ideas\/2-\d{4}-\d{2}-\d{2}-2$/)
  await page.goBack()
  await expect(selectedIdea(page)).toContainText('중고 옷 시세 비교')
})

test('지난 날짜로 넘어가면 제목이 바뀌고 마지막에서 멈춘다', async ({ page }) => {
  await page.goto('/home')
  await page.getByRole('listbox', { name: '아이디어' }).focus()

  for (let count = 0; count < 5; count++) await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('heading', { name: '1일 전 뜰각은?' })).toBeVisible()
  await expect(selectedIdea(page)).toContainText('마켓 지도 모음')

  await page.keyboard.press('End')
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('heading', { name: '2일 전 뜰각은?' })).toBeVisible()
  await expect(selectedIdea(page)).toContainText('동네 러닝 짝 찾기')
})

test('로그인 뒤 화면은 검색에 노출되지 않는다', async ({ page }) => {
  for (const path of ['/home', '/archive', '/ideas/1-2026-12-01-1']) {
    await page.goto(path)
    await expect(page.getByRole('main')).toBeVisible()
    await expect(page.locator('meta[name="robots"][content="noindex"]').first()).toBeAttached()
    await expect(page.locator('meta[name="robots"]:not([content="noindex"])')).toHaveCount(0)
  }
})

test('아이디어를 받는 동안에는 로딩 상태가 보인다', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('banban.mock.trend-scenario', 'slow'))
  await page.goto('/home')
  await expect(page.getByLabel('불러오는 중')).toBeVisible()
  await expect(page.getByRole('heading', { name: '오늘의 뜰각은?' })).toBeVisible()
})

test('아이디어가 없으면 준비 중 안내를 보여 준다', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('banban.mock.trend-scenario', 'empty'))
  await page.goto('/home')
  await expect(page.getByText('오늘의 아이디어를 준비하고 있어요')).toBeVisible()
})

test('아이디어를 불러오지 못한 뒤 다시 시도할 수 있다', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('banban.mock.trend-scenario', 'error'))
  await page.goto('/home')
  await expect(page.getByText('오늘의 아이디어를 불러오지 못했어요')).toBeVisible()
  await page.evaluate(() => sessionStorage.removeItem('banban.mock.trend-scenario'))
  await page.getByRole('button', { name: '다시 시도' }).click()
  await expect(page.getByRole('heading', { name: '오늘의 뜰각은?' })).toBeVisible()
})
