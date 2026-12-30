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

test('홈에서 퍼진 라임을 상세가 이어받아 걷고, 끝나면 전환 표시를 지운다', async ({ page }) => {
  await page.goto('/home')
  await page.getByRole('link', { name: '아이디어 보기' }).click()

  // 표시가 남아 있으면 댓글을 쓰고 아래 버튼이 다시 보일 때마다 나타나는 움직임이 되풀이된다
  const blooming = page.locator('[data-blooming]')
  await blooming.waitFor({ state: 'attached' })
  await blooming.waitFor({ state: 'detached' })
  await expect(page.getByRole('heading', { level: 1, name: '특별관 비교 서비스' })).toBeVisible()
})

test('보관함은 옆에서 밀려 들어오고, 뒤로 가면 반대로 나간다', async ({ page }) => {
  const transition = (type: string) =>
    page.waitForFunction(
      (name) => document.documentElement.matches(`:active-view-transition-type(${name})`),
      type,
    )
  await page.goto('/home')
  const open = page.getByRole('button', { name: '보관함' })
  await open.waitFor()

  await Promise.all([transition('push'), open.click()])
  await expect(page.getByRole('heading', { level: 1, name: '보관함' })).toBeVisible()
  await Promise.all([transition('pop'), page.getByRole('button', { name: '뒤로 가기' }).click()])
  await expect(page.getByRole('link', { name: '아이디어 보기' })).toBeVisible()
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

test('상세에서 저장한 아이디어를 보관함에서 다시 열고, 저장을 풀 수 있다', async ({ page }) => {
  await page.goto('/home')
  await page.getByRole('link', { name: '아이디어 보기' }).click()
  await expect(page.getByRole('heading', { level: 1, name: '특별관 비교 서비스' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '듄3, 무슨 일이야?' })).toBeVisible()

  // 아래 버튼으로 저장 → 토스트 → 헤더 북마크도 같이 바뀐다
  await page.getByRole('button', { name: '보관함에 저장' }).last().click()
  await expect(page.getByText('보관함에 저장했어요', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: '저장했어요' })).toBeVisible()
  await expect(page.getByRole('button', { name: '보관함에서 빼기' })).toBeVisible()

  await page.getByRole('button', { name: '뒤로 가기' }).click()
  await page.getByRole('button', { name: '보관함', exact: true }).click()
  await expect(page).toHaveURL(/\/archive$/)
  await page.getByRole('link', { name: /특별관 비교 서비스/ }).click()

  await expect(page.getByRole('heading', { level: 1, name: '특별관 비교 서비스' })).toBeVisible()
  await page.getByRole('button', { name: '보관함에서 빼기' }).click()
  await expect(page.getByText('보관함에서 삭제했어요', { exact: true })).toBeVisible()
  await page.goBack()
  await expect(page.getByText('아직 저장한 아이디어가 없어요')).toBeVisible()
})

test('참고한 글 창을 열고 바깥을 누르면 닫힌다', async ({ page }) => {
  await page.goto('/home')
  await page.getByRole('link', { name: '아이디어 보기' }).click()
  await page.getByRole('button', { name: '참고한 글 3' }).click()

  const sheet = page.getByRole('dialog', { name: '참고한 글 3' })
  await expect(sheet.getByRole('listitem')).toHaveCount(3)
  await page.mouse.click(200, 60)
  await expect(sheet).toBeHidden()
})

test('댓글과 답글을 남기고 내 댓글을 지운다', async ({ page }) => {
  await page.goto('/home')
  await page.getByRole('link', { name: '아이디어 보기' }).click()
  await page.getByRole('button', { name: /^빌더로/ }).click()
  await expect(page.getByRole('button', { name: /^빌더로/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  )

  await page.getByRole('textbox', { name: '댓글 쓰기' }).fill('지금 당장 만들어 보고 싶어요')
  await page.getByRole('button', { name: '댓글 등록' }).click()
  await expect(page.getByText('댓글을 등록했어요', { exact: true })).toBeVisible()
  await expect(page.getByText('댓글 4개')).toBeVisible()

  const comments = page.getByRole('article')
  await comments.filter({ hasText: '졸린 수달' }).getByRole('button', { name: '답글달기' }).click()
  await page.getByRole('textbox', { name: '답글 쓰기' }).fill('저도요')
  await page.getByRole('button', { name: '답글 등록' }).click()
  await expect(comments.filter({ hasText: '저도요' }).last()).toBeVisible()

  await comments
    .filter({ hasText: '지금 당장 만들어 보고 싶어요' })
    .getByRole('button', { name: /댓글 메뉴$/ })
    .click()
  await page.getByRole('button', { name: '삭제하기' }).click()
  await page.getByRole('button', { name: '확인' }).click()
  await expect(page.getByText('댓글을 삭제했어요', { exact: true })).toBeVisible()
  await expect(page.getByText('댓글 3개')).toBeVisible()
})

test('답글 주소로 들어오면 그 답글을 펼쳐서 보여 준다', async ({ page }) => {
  await page.goto('/home')
  await page.getByRole('link', { name: '아이디어 보기' }).click()
  await page.getByText('댓글 3개').waitFor()
  const { pathname } = new URL(page.url())
  const ideaId = pathname.split('/').at(-1)!

  await page.goto(`${pathname}?comment=${encodeURIComponent(`${ideaId}:3:1`)}`)
  await expect(page.getByRole('article', { name: '느긋한 판다님의 답글' })).toBeInViewport()
})

test('보관함에서 골라 삭제하면 목록에서 빠지고 알림이 뜬다', async ({ page }) => {
  await page.goto('/home')
  await page.getByRole('link', { name: '아이디어 보기' }).click()
  await page.getByRole('button', { name: '보관함에 저장' }).first().click()
  await expect(page.getByRole('button', { name: '저장했어요' })).toBeVisible()
  await page.goto('/archive')
  await expect(page.getByRole('button', { name: '저장한 아이디어 1' })).toBeVisible()

  const edit = page.getByRole('button', { name: '편집', exact: true })
  await edit.click()
  await page.getByRole('button', { name: '취소', exact: true }).click()
  await expect(page.getByRole('checkbox')).toHaveCount(0)
  await edit.click()
  // 편집 중에는 카드 전체가 선택 영역(label)이라 카드를 누르면 체크된다
  const select = page.getByRole('checkbox', { name: '특별관 비교 서비스 선택' })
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

test('답글 알림을 열면 그 답글이 보이고 돌아오면 읽음으로 표시된다', async ({ page }) => {
  await page.goto('/home')
  await page.getByRole('button', { name: /알림함/ }).click()
  const notification = page.getByRole('link', { name: /층별로 보이면/ })
  await expect(notification).toContainText('읽지 않음')
  await notification.click()

  await expect(page).toHaveURL(/comment=4-.*(?:%3A|:)2(?:%3A|:)1/)
  const reply = page.getByRole('article', { name: '신난 고래님의 답글' })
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
  await page.getByRole('link', { name: /특별관 비교 서비스/ }).click()

  const comment = page.getByRole('article', { name: '바쁜 다람쥐님의 댓글' })
  await expect(page).toHaveURL(/comment=4-.*(?:%3A|:)2/)
  await expect(comment).toBeInViewport({ ratio: 0.9 })
  await expect(comment).toBeFocused()
  await page.reload()
  await expect(comment).toBeInViewport({ ratio: 0.9 })
  await expect(comment).toBeFocused()
  await page.getByRole('button', { name: '뒤로 가기' }).click()
  await expect(page).toHaveURL(/\/archive\?tab=comments$/)
  await expect(comments).toHaveAttribute('aria-pressed', 'true')
})
