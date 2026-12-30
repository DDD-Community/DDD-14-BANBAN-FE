import { expect, test } from '@playwright/test'

/**
 * UT(12/19) 핵심 시나리오 중 FE 담당 구간: 홈 → 카드뉴스 → 아이디어 저장 → 보관함 확인.
 * 홈의 빈 결과·오류를 독립적으로 재현하기 위해 /home에서 시작한다.
 * API 응답과 북마크는 dev:mock의 MSW 핸들러에서 제공한다.
 */
test('홈에서 카드뉴스를 넘겨 보고 저장하면 보관함에서 다시 볼 수 있다', async ({ page }) => {
  await page.goto('/home')
  await expect(page.getByRole('heading', { name: '오늘의 뜰각' })).toBeVisible()
  await expect(
    page.getByRole('list', { name: '오늘의 아이디어' }).getByRole('listitem'),
  ).toHaveCount(3)

  // 홈 카드 → 카드뉴스
  await page.getByRole('link', { name: /MCP 서버 비교 보드/ }).click()
  await expect(page).toHaveURL(/\/ideas\/1-2026-12-01-1$/)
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
  await expect(page.getByRole('button', { name: '저장한 아이디어 1' })).toBeVisible()
  await page.reload()
  await page.getByRole('link', { name: /MCP 서버 비교 보드/ }).click()
  await expect(page).toHaveURL(/\/ideas\/1-2026-12-01-1$/)
  await expect(page.getByRole('button', { name: '보관함에서 빼기' })).toBeVisible()
  await page.getByRole('radio', { name: '펼쳐보기' }).click()
  await expect(page).toHaveURL(/view=spread$/)
  await expect(
    page.getByRole('heading', { name: 'MCP 서버, 비교해주면 어때?', level: 1 }),
  ).toBeVisible()
})

test('보관함에서 골라 삭제하면 목록에서 빠지고 알림이 뜬다', async ({ page }) => {
  await page.goto('/home')
  await expect(page.getByRole('heading', { name: '오늘의 뜰각' })).toBeVisible()
  await page.getByRole('button', { name: '보관함에 저장' }).first().click()
  await expect(page.getByRole('button', { name: '보관함에서 빼기' })).toHaveCount(1)

  await page.getByRole('button', { name: '보관함', exact: true }).click()
  await expect(page.getByRole('button', { name: '저장한 아이디어 1' })).toBeVisible()

  const edit = page.getByRole('button', { name: '편집', exact: true })
  await edit.click()
  await page.getByRole('button', { name: '취소', exact: true }).click()
  await expect(page.getByRole('checkbox')).toHaveCount(0)
  await edit.click()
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
  for (const path of ['/home', '/archive', '/ideas/1-2026-12-01-1']) {
    await page.goto(path)
    await expect(page.getByRole('main')).toBeVisible()
    await expect(page.locator('meta[name="robots"][content="noindex"]').first()).toBeAttached()
    await expect(page.locator('meta[name="robots"]:not([content="noindex"])')).toHaveCount(0)
  }
})

test('오늘의 아이디어 요청 중에는 로딩 상태가 보인다', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('banban.mock.trend-scenario', 'slow'))
  await page.goto('/home')
  await expect(page.getByLabel('불러오는 중')).toBeVisible()
  await expect(page.getByRole('heading', { name: '오늘의 뜰각' })).toBeVisible()
})

test('응답에 카드가 없으면 준비 중 안내를 보여 준다', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('banban.mock.trend-scenario', 'empty'))
  await page.goto('/home')
  await expect(page.getByText('오늘의 아이디어를 준비하고 있어요')).toBeVisible()
})

test('오늘의 아이디어를 불러오지 못한 뒤 다시 시도할 수 있다', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('banban.mock.trend-scenario', 'error'))
  await page.goto('/home')
  await expect(page.getByText('오늘의 아이디어를 불러오지 못했어요')).toBeVisible()
  await page.evaluate(() => sessionStorage.removeItem('banban.mock.trend-scenario'))
  await page.getByRole('button', { name: '다시 시도' }).click()
  await expect(page.getByRole('heading', { name: '오늘의 뜰각' })).toBeVisible()
})

test('답글 알림을 열면 그 답글이 보이고 돌아오면 읽음으로 표시된다', async ({ page }) => {
  await page.goto('/notifications')
  const notification = page.getByRole('link', { name: /종류별로 보이면/ })
  await expect(notification).toContainText('읽지 않음')
  await notification.click()

  await expect(page).toHaveURL(/comment=mock-reply-1/)
  const reply = page.getByRole('article', { name: '느긋한 판다의 댓글' })
  await expect(reply).toBeInViewport({ ratio: 0.9 })
  await expect(reply).toBeFocused()
  await page.getByRole('button', { name: '뒤로 가기' }).click()

  await expect(page).toHaveURL(/\/notifications$/)
  await expect(notification).toBeVisible()
  await expect(notification).not.toContainText('읽지 않음')
})

test('보관함에서 작성한 댓글을 열면 해당 위치로 이동하고 댓글 탭으로 돌아온다', async ({
  page,
}) => {
  await page.goto('/archive')
  const comments = page.getByRole('button', { name: '내가 쓴 댓글 1' })
  await comments.click()
  await page.getByRole('link', { name: /MCP 서버 비교 보드/ }).click()

  const comment = page.getByRole('article', { name: '바쁜 다람쥐의 댓글' })
  await expect(page).toHaveURL(/comment=preview-comment/)
  await expect(comment).toBeInViewport({ ratio: 0.9 })
  await expect(comment).toBeFocused()
  await page.reload()
  await expect(comment).toBeInViewport({ ratio: 0.9 })
  await expect(comment).toBeFocused()
  await page.getByRole('button', { name: '뒤로 가기' }).click()
  await expect(page).toHaveURL(/\/archive\?tab=comments$/)
  await expect(comments).toHaveAttribute('aria-pressed', 'true')
})
