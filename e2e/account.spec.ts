import { test, expect } from '@playwright/test'

test.use({ baseURL: 'http://localhost:4174' })

test('새 계정의 선택이 설정에 반영되고 로그아웃과 탈퇴를 구분한다', async ({ page }) => {
  test.setTimeout(60_000)
  await page.goto('/settings')
  const provider = page.getByRole('button', { name: '카카오로 로그인하기' })
  const authResponse = (path: string) =>
    page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/v1/auth/' + path &&
        response.request().method() === 'POST',
    )
  const credentials = { provider: 'KAKAO', idToken: 'mock-id-token-kakao' }
  const notificationPrompt = page.getByRole('dialog', { name: /알림을 보내도 될까요/ })
  const [login, registration] = await Promise.all([
    authResponse('login'),
    authResponse('register'),
    provider.click(),
  ])
  expect(login.status()).toBe(404)
  expect(login.request().postDataJSON()).toEqual(credentials)
  expect(await login.json()).toEqual({ code: 'USER_NOT_REGISTERED' })
  expect(registration.status()).toBe(201)
  expect(registration.request().postDataJSON()).toEqual({
    ...credentials,
    notificationTime: '08:00',
    pushEnabled: false,
  })
  await expect(page).toHaveURL(/\/home$/)
  await expect(page.getByRole('radiogroup', { name: '관심 분야' })).toHaveCount(0)
  await expect(notificationPrompt).toBeVisible()
  await notificationPrompt.getByRole('button', { name: '허용 안 함' }).click()
  await expect(notificationPrompt).toBeHidden()
  const next = page.getByRole('button', { name: '다음' })
  const { refreshToken } = (await registration.json()) as { refreshToken: string }
  expect(refreshToken).toBeTruthy()
  await expect(page).toHaveURL(/\/home$/)
  await page.getByRole('button', { name: '설정', exact: true }).click()
  await expect(page.getByRole('button', { name: /알림 시간 오전 8시/ })).toBeVisible()
  await expect(page.getByRole('switch', { name: '새 아이디어 알림' })).not.toBeChecked()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['알림 설정', '프로필', '기타'])
  await expect(
    page.getByRole('button', { name: /관심 분야|관심 유형|온보딩 다시 시작/ }),
  ).toHaveCount(0)
  await expect(page.getByRole('button', { name: '탈퇴하기' })).toBeVisible()
  const replyAlerts = page.getByRole('switch', { name: '답글 알림' })
  const [replySaved] = await Promise.all([
    page.waitForResponse(
      (response) =>
        response.url().endsWith('/users/me/preferences') && response.request().method() === 'PATCH',
    ),
    replyAlerts.click(),
  ])
  expect(replySaved.request().postDataJSON()).toEqual({ replyPushEnabled: true })
  await expect(replyAlerts).toBeChecked()
  const nicknameResponse = (method: 'GET' | 'PATCH') =>
    page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/v1/users/me/nickname' &&
        response.request().method() === method,
    )
  await page.getByRole('button', { name: /닉네임 뜰각러/ }).click()
  const nickname = page.getByRole('textbox', { name: '닉네임' })
  const saveNickname = page.getByRole('button', { name: '변경하기' })
  await expect(page.getByText(/2~10자, 한글/)).toHaveCount(0)
  await expect(nickname).toHaveAccessibleDescription('3/10')
  await expect(saveNickname).toBeDisabled()
  await page.getByRole('button', { name: '닉네임 지우기' }).click()
  await expect(nickname).toBeEmpty()
  await expect(page.getByText('0/10', { exact: true })).toBeVisible()
  await expect(saveNickname).toBeDisabled()
  await expect(nickname).toHaveAccessibleDescription('0/10')
  await nickname.fill('가')
  await expect(page.getByRole('alert')).toHaveText('닉네임은 2자 이상 입력해주세요.')
  await expect(saveNickname).toBeDisabled()
  await nickname.fill('a!')
  await expect(page.getByRole('alert')).toHaveText(/한글, 영문, 숫자/)
  await expect(nickname).toHaveAttribute('aria-invalid', 'true')
  await expect(nickname.locator('..')).toHaveClass(/border-red/)
  await expect(saveNickname).toBeDisabled()
  await nickname.fill('abcdefghijk')
  await expect(nickname).toHaveValue('abcdefghij')
  await expect(page.getByText('10/10', { exact: true })).toBeVisible()
  await expect(nickname).toHaveAccessibleDescription('10/10')
  await expect(page.getByRole('alert')).toHaveCount(0)
  await nickname.fill('  사과뜰각러  ')
  const [duplicate] = await Promise.all([nicknameResponse('PATCH'), saveNickname.click()])
  expect(duplicate.status()).toBe(409)
  expect(await duplicate.json()).toEqual({ code: 'NICKNAME_ALREADY_EXISTS' })
  await expect(page.getByRole('alert')).toHaveText('이미 사용 중인 닉네임이에요')
  await expect(saveNickname).toBeDisabled()
  for (const blocked of ['미친', 'ㅅ ㅂ', 'ㅂㅅ']) {
    await nickname.fill(blocked)
    await expect(page.getByRole('alert')).toHaveText(/사용할 수 없는 표현이 포함되어 있어요/)
    await expect(saveNickname).toBeDisabled()
  }
  await nickname.fill('새끼고양이')
  await expect(page.getByRole('alert')).toHaveCount(0)
  await expect(saveNickname).toBeEnabled()
  await nickname.fill('  아이디어   왕  ')
  const [updated] = await Promise.all([nicknameResponse('PATCH'), saveNickname.click()])
  expect(updated.status()).toBe(200)
  expect(updated.request().postDataJSON()).toEqual({ nickname: '아이디어 왕' })
  expect(await updated.json()).toEqual({ nickname: '아이디어 왕' })
  const savedNickname = page.getByRole('button', { name: /닉네임 아이디어 왕/ })
  await expect(savedNickname).toBeVisible()
  await page.getByRole('button', { name: '닫기' }).click()
  const [reopenedNickname] = await Promise.all([
    nicknameResponse('GET'),
    page.getByRole('button', { name: '설정', exact: true }).click(),
  ])
  expect(await reopenedNickname.json()).toEqual({ nickname: '아이디어 왕' })
  await expect(savedNickname).toBeVisible()
  const [restoredNickname] = await Promise.all([nicknameResponse('GET'), page.reload()])
  expect(await restoredNickname.json()).toEqual({ nickname: '아이디어 왕' })
  await expect(savedNickname).toBeVisible()
  await page.getByRole('button', { name: /알림 시간 오전 8시/ }).click()
  const timeSheet = page.getByRole('dialog', { name: '알림 시간 변경' })
  const saveTime = timeSheet.getByRole('button', { name: '변경하기' })
  await expect(saveTime).toBeDisabled()
  await expect(timeSheet.getByText(/오늘은 예정된 시간에 받고/)).toBeHidden()
  const clock = timeSheet.getByRole('listbox', { name: '시', exact: true })
  await clock.focus()
  await page.keyboard.press('End')
  await expect(timeSheet.getByText(/부터 오전 12시에 받아요/)).toBeVisible()
  await expect(saveTime).toBeEnabled()
  await saveTime.click()
  await expect(page.getByRole('status')).toContainText('알림 시간을 오전 12시로 변경했어요')
  await page.getByRole('switch', { name: '새 아이디어 알림' }).click()
  await expect(page.getByRole('switch', { name: '새 아이디어 알림' })).toBeChecked()
  await page.reload()
  await expect(page.getByRole('button', { name: /알림 시간 오전 12시/ })).toBeVisible()
  await expect(page.getByRole('switch', { name: '새 아이디어 알림' })).toBeChecked()
  await page.getByRole('button', { name: '로그아웃', exact: true }).click()
  const [logout] = await Promise.all([
    authResponse('logout'),
    page.getByRole('dialog').getByRole('button', { name: '로그아웃' }).click(),
  ])
  expect(logout.status()).toBe(204)
  expect(logout.request().postDataJSON()).toEqual({ refreshToken })
  await expect(page).toHaveURL(/\/login$/)
  await page.reload()
  await expect(provider).toBeVisible()
  await page.goto('/settings')
  await expect(page).toHaveURL(/\/login$/)
  const [registeredLogin] = await Promise.all([authResponse('login'), provider.click()])
  expect(registeredLogin.status()).toBe(200)
  expect(registeredLogin.request().postDataJSON()).toEqual(credentials)
  await expect(page).toHaveURL(/\/home$/)
  await expect(notificationPrompt).toBeHidden()
  await page.getByRole('button', { name: '설정', exact: true }).click()
  await expect(savedNickname).toBeVisible()
  await expect(page.getByRole('button', { name: /알림 시간 오전 12시/ })).toBeVisible()
  await expect(page.getByRole('switch', { name: '새 아이디어 알림' })).toBeChecked()
  await page.goto('/settings?withdraw=survey')
  await expect(page).toHaveURL(/withdraw=notice$/)
  await expect(next).toBeDisabled()
  await page.getByRole('button', { name: '뒤로 가기' }).click()
  await page.getByRole('button', { name: '탈퇴하기', exact: true }).click()
  await expect(page.getByRole('heading', { name: '회원 탈퇴' })).toBeVisible()
  await expect(next).toBeDisabled()
  await page.getByRole('checkbox', { name: /확인하고 동의/ }).check()
  await next.click()
  const submit = page.getByRole('button', { name: '탈퇴하기', exact: true })
  await expect(submit).toBeEnabled()
  await page.getByRole('checkbox', { name: '기타' }).check()
  const comment = page.getByRole('textbox', { name: '기타 탈퇴 사유' })
  await comment.fill('알림을 조절하고 싶어요')
  await page.goBack()
  await expect(page.getByRole('checkbox', { name: /확인하고 동의/ })).toBeChecked()
  await next.click()
  await expect(comment).toHaveValue('알림을 조절하고 싶어요')
  const deletion = page.waitForRequest(
    (request) => request.method() === 'DELETE' && request.url().endsWith('/__mock/account'),
  )
  await submit.click()
  expect((await deletion).postDataJSON()).toEqual({
    reasons: ['other'],
    comment: '알림을 조절하고 싶어요',
  })
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByRole('status')).toHaveText(/탈퇴가 완료되었어요/)
  await expect(page.getByRole('status')).toHaveCount(0, { timeout: 5000 })
  await provider.click()
  await expect(notificationPrompt).toBeVisible()
})

test('Apple 신규 로그인도 첫 알림 선택 뒤 홈에 머무른다', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: 'Apple로 로그인하기' }).click()
  await expect(page).toHaveURL(/\/home$/)
  const dialog = page.getByRole('dialog', { name: /알림을 보내도 될까요/ })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: '허용', exact: true }).click()
  await expect(dialog).toBeHidden()
  await page.reload()
  await expect(page.getByRole('heading', { name: '오늘의 뜰각은?' })).toBeVisible()
  await expect(dialog).toBeHidden()
})

test('푸시 설정 유지와 토큰 만료 후 재시도 및 로그인 복귀를 확인한다', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: '카카오로 로그인하기' }).click()
  await page
    .getByRole('dialog', { name: /알림을 보내도 될까요/ })
    .getByRole('button', { name: '허용', exact: true })
    .click()
  const settings = page.getByRole('button', { name: '설정', exact: true })
  await settings.click()
  const toggle = page.getByRole('switch', { name: '새 아이디어 알림' })
  await expect(toggle).toBeChecked()

  const responseFor = (method: string) =>
    page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/v1/users/me/preferences' &&
        response.request().method() === method,
    )
  const [patch] = await Promise.all([responseFor('PATCH'), toggle.click()])
  expect(patch.status()).toBe(200)
  expect(patch.request().postDataJSON()).toEqual({ pushEnabled: false })
  const saved = {
    interestCategory: 'DEV_AI',
    ideaType: 'PRACTICAL_TOOL',
    notificationTime: '08:00',
    pushEnabled: false,
  }
  expect(await patch.json()).toEqual(saved)
  await expect(toggle).not.toBeChecked()

  await page.getByRole('button', { name: '닫기' }).click()
  const [reopened] = await Promise.all([responseFor('GET'), settings.click()])
  expect(await reopened.json()).toEqual(saved)
  await expect(toggle).toHaveAttribute('aria-checked', 'false')
  const [reloaded] = await Promise.all([responseFor('GET'), page.reload()])
  expect(await reloaded.json()).toEqual(saved)
  await expect(toggle).toHaveAttribute('aria-checked', 'false')

  const refreshResponse = (status: number) =>
    page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/v1/auth/refresh' &&
        response.request().method() === 'POST' &&
        response.status() === status,
    )
  const setToken = (kind: 'access' | 'refresh') =>
    page.evaluate(
      (key) => sessionStorage.setItem('banban.mock.account.' + key + '-token', 'expired'),
      kind,
    )
  await setToken('access')
  const successfulRefresh = refreshResponse(200)
  const retriedPatch = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === '/api/v1/users/me/preferences' &&
      response.request().method() === 'PATCH' &&
      response.status() === 200,
  )
  const [expired] = await Promise.all([responseFor('PATCH'), toggle.click()])
  expect(expired.status()).toBe(401)
  const renewed = (await (await successfulRefresh).json()) as {
    accessToken: string
    refreshToken: string
  }
  const retried = await retriedPatch
  expect(retried.request().postDataJSON()).toEqual(expired.request().postDataJSON())
  expect(retried.request().headers()['authorization']).toBe('Bearer ' + renewed.accessToken)
  await expect(toggle).toBeChecked()

  await setToken('access')
  await setToken('refresh')
  const failedRefresh = refreshResponse(401)
  const [failed] = await Promise.all([responseFor('PATCH'), toggle.click()])
  expect(failed.status()).toBe(401)
  const refreshFailure = await failedRefresh
  expect(refreshFailure.request().postDataJSON()).toEqual({ refreshToken: renewed.refreshToken })
  expect(await refreshFailure.json()).toEqual({ code: 'INVALID_REFRESH_TOKEN' })
  await expect(page).toHaveURL(/\/login$/)
  await page.reload()
  await expect(page.getByRole('button', { name: '카카오로 로그인하기' })).toBeVisible()
  const session: unknown = await page.evaluate(async () => {
    const response = await fetch('/__mock/account/session')
    return response.json() as Promise<unknown>
  })
  expect(session).toBeNull()
})

test('기존 관심 분야·유형 편집 주소로 진입해 취소하거나 저장할 수 있다', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: '카카오로 로그인하기' }).click()
  await page.getByRole('dialog').getByRole('button', { name: '허용 안 함' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.goto('/settings?edit=topic')
  await expect(page.getByRole('radio', { name: /개발/ })).toBeChecked()
  await page.getByRole('radio', { name: '음식' }).click()
  await page.getByRole('button', { name: '변경하기' }).click()
  await expect(page.getByRole('status')).toContainText('관심 분야를 음식으로 변경했어요')
  await page.goto('/settings?edit=purpose')
  await expect(page.getByRole('radio', { name: /실용적인 툴/ })).toBeChecked()
  const save = page.getByRole('button', { name: '변경하기' })
  await expect(save).toBeDisabled()
  await page.getByRole('radio', { name: /수익화 아이디어/ }).click()
  await page.getByRole('button', { name: '뒤로 가기' }).click()
  await expect(page).toHaveURL(/\/settings$/)
  await page.goto('/settings?edit=purpose')
  await expect(page.getByRole('radio', { name: /실용적인 툴/ })).toBeChecked()
  await page.getByRole('radio', { name: /수익화 아이디어/ }).click()
  await save.click()
  await expect(page.getByRole('status')).toContainText('관심 유형을 수익화 아이디어로 변경했어요')
  await page.goto('/settings?edit=topic')
  await expect(page.getByRole('radio', { name: '음식' })).toBeChecked()
  await page.goto('/settings?edit=purpose')
  await expect(page.getByRole('radio', { name: /수익화 아이디어/ })).toBeChecked()
})

test('온보딩을 다시 시작하면 보관함을 비운다', async ({ page }) => {
  await page.goto('/login')
  const registered = page.waitForResponse((r) => r.url().endsWith('/auth/register'))
  const recent = page.waitForRequest((r) => r.url().endsWith('/trend-ideas/card-news/recent'))
  await page.getByRole('button', { name: 'Apple로 로그인하기' }).click()
  await page.getByRole('dialog').getByRole('button', { name: '허용 안 함' }).click()
  const { accessToken } = (await (await registered).json()) as { accessToken: string }
  const authorization = 'Bearer ' + accessToken
  expect((await recent).headers().authorization).toBe(authorization)
  await page.getByRole('link', { name: '아이디어 보기' }).click()
  const save = page.waitForRequest((r) => r.method() === 'POST' && r.url().endsWith('/bookmarks'))
  await page.getByRole('button', { name: '보관함에 저장' }).first().click()
  expect((await save).headers().authorization).toBe(authorization)
  await page.goBack()
  await page.getByRole('button', { name: '보관함', exact: true }).click()
  await expect(page.getByRole('button', { name: '저장한 아이디어 1' })).toBeVisible()
  const restored = page.waitForRequest((r) => r.url().endsWith('/bookmarks'))
  await page.reload()
  expect((await restored).headers().authorization).toBe(authorization)
  await expect(page.getByRole('button', { name: '저장한 아이디어 1' })).toBeVisible()
  await page.goto('/onboarding?restart=true')
  await expect(page.getByRole('button', { name: '다음' })).toBeDisabled()
  await page.getByRole('button', { name: '뒤로 가기' }).click()
  await page.getByRole('button', { name: '닫기' }).click()
  await page.getByRole('button', { name: '보관함', exact: true }).click()
  await expect(page.getByRole('button', { name: '저장한 아이디어 1' })).toBeVisible()
  await page.getByRole('button', { name: '뒤로 가기' }).click()
  await page.goto('/onboarding?restart=true')
  await page.getByRole('radio', { name: /개발/ }).click()
  await page.getByRole('button', { name: '다음' }).click()
  await page.getByRole('radio', { name: /실용적인 툴/ }).click()
  await page.getByRole('button', { name: '다음' }).click()
  await page.getByRole('button', { name: '시작하기' }).click()
  await expect(page.getByRole('dialog')).toContainText('삭제한 아이디어는 복구할 수 없어요.')
  const deleted = page.waitForResponse(
    (r) => r.request().method() === 'DELETE' && r.url().includes('/bookmarks?'),
  )
  await page.getByRole('dialog').getByRole('button', { name: '허용 안 함' }).click()
  const reset = await deleted
  expect(reset.ok()).toBe(true)
  expect(reset.request().headers().authorization).toBe(authorization)
  await expect(page).toHaveURL(/\/home$/)
  await expect(page.getByRole('heading', { name: '오늘의 뜰각은?' })).toBeVisible()
  await page.getByRole('button', { name: '보관함', exact: true }).click()
  await expect(page.getByText('아직 저장한 아이디어가 없어요')).toBeVisible()
})
