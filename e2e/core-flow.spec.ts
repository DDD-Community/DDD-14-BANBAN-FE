import { expect, test } from '@playwright/test'

/**
 * UT(12/19) 핵심 시나리오 중 FE 담당 구간: 홈 → 카드뉴스 → 아이디어 저장 → 보관함 확인.
 * 로그인·온보딩은 아직 연결 전이라 /home에서 시작한다.
 * 지금은 임시 응답(메모리 저장소)이라 새로고침하면 저장 목록이 비워진다. 그래서 한 흐름 안에서 확인한다.
 */
test('홈에서 카드뉴스를 넘겨 보고 저장하면 보관함에서 다시 볼 수 있다', async ({ page }) => {
  await page.goto('/home')
  await expect(page.getByRole('heading', { name: '오늘의 뜰각' })).toBeVisible()
  await expect(
    page.getByRole('list', { name: '오늘의 아이디어' }).getByRole('listitem'),
  ).toHaveCount(3)

  // 홈 카드 → 카드뉴스
  await page.getByRole('link', { name: /MCP 서버 비교 보드/ }).click()
  await expect(page).toHaveURL(/\/ideas\/mcp-board$/)
  const progress = page.getByRole('progressbar')
  await expect(progress).toHaveAttribute('aria-valuenow', '1')

  // 4장 끝까지 넘기기
  for (const step of ['2', '3', '4']) {
    await page.getByRole('button', { name: '다음' }).click()
    await expect(progress).toHaveAttribute('aria-valuenow', step)
  }

  // 마지막 장에서 저장 → 토스트 → 버튼이 '보관함에서 보기'로 바뀜
  await page.getByRole('button', { name: '보관함에 저장' }).last().click()
  await expect(page.getByText('보관함에 저장했어요', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: '보관함에서 보기' }).click()

  // 보관함에서 확인하고 다시 열기
  await expect(page).toHaveURL(/\/archive$/)
  await expect(page.getByText('저장한 아이디어 1개')).toBeVisible()
  await page.getByRole('link', { name: /MCP 서버 비교 보드/ }).click()
  await expect(page).toHaveURL(/\/ideas\/mcp-board$/)
  await expect(page.getByRole('button', { name: '보관함에서 빼기' })).toBeVisible()
})

test('보관함에서 골라 삭제하면 목록에서 빠지고 알림이 뜬다', async ({ page }) => {
  await page.goto('/home')
  await expect(page.getByRole('heading', { name: '오늘의 뜰각' })).toBeVisible()
  await page.getByRole('button', { name: '보관함에 저장' }).first().click()
  await expect(page.getByRole('button', { name: '보관함에서 빼기' })).toHaveCount(1)

  await page.getByRole('button', { name: '보관함', exact: true }).click()
  await expect(page.getByText('저장한 아이디어 1개')).toBeVisible()

  await page.getByRole('button', { name: '편집' }).click()
  // 편집 중에는 카드 전체가 선택 영역(label)이라 카드를 누르면 체크된다
  const select = page.getByRole('checkbox', { name: 'MCP 서버 비교 보드 선택' })
  await page.locator('label').filter({ has: select }).click()
  await expect(select).toBeChecked()
  await page.getByRole('button', { name: '1개 삭제' }).click()
  await page.getByRole('button', { name: '확인' }).click()

  await expect(page.getByRole('dialog', { name: '삭제되었습니다.' })).toBeVisible()
  await expect(page.getByText('아직 저장한 아이디어가 없어요')).toBeVisible()
})

test('로그인 뒤 화면은 검색에 노출되지 않는다', async ({ page }) => {
  for (const path of ['/home', '/archive', '/ideas/mcp-board']) {
    await page.goto(path)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
  }
})
