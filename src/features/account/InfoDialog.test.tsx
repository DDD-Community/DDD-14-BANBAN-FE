import { screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { openInAppBrowser } from '@/shared/platform/in-app-browser'
import { renderWithProviders } from '@/shared/test/render'
import { LoginScreen } from './LoginScreen'
import { SettingsScreen } from './SettingsScreen'

vi.mock('@/shared/platform/in-app-browser', () => ({ openInAppBrowser: vi.fn() }))

it.each(['로그인', '설정'])('%s에서 공개 개인정보처리방침을 연다', async (page) => {
  vi.mocked(openInAppBrowser).mockResolvedValueOnce(undefined)
  const { user } = renderWithProviders(
    page === '로그인' ? (
      <LoginScreen onLogin={vi.fn()} />
    ) : (
      <SettingsScreen
        preferences={{ hour: 9, notifications: false }}
        onEdit={vi.fn()}
        onHome={vi.fn()}
        onWithdraw={vi.fn()}
        onExit={vi.fn()}
        persist={vi.fn()}
        persistNickname={vi.fn()}
      />
    ),
  )
  await user.click(screen.getByRole('button', { name: '개인정보처리방침' }))
  expect(openInAppBrowser).toHaveBeenCalledWith(
    'https://better-adapter-e80.notion.site/429d3c526b2a80f0a557e30aadde669b',
  )
  expect(screen.queryByRole('dialog')).toBeNull()
  await user.click(screen.getByRole('button', { name: '이용약관' }))
  expect(await screen.findByText('정식 문서를 준비하고 있어요.')).toBeVisible()
})

it('브라우저 열기에 실패하면 다시 시도할 수 있도록 안내한다', async () => {
  vi.mocked(openInAppBrowser).mockRejectedValueOnce(new Error('open failed'))
  const { user } = renderWithProviders(<LoginScreen onLogin={vi.fn()} />)
  await user.click(screen.getByRole('button', { name: '개인정보처리방침' }))
  expect(await screen.findByText(/개인정보처리방침을 열지 못했어요/)).toBeVisible()
})
