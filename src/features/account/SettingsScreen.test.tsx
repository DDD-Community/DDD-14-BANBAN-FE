import { screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import * as api from './api'
import { AccountGate } from './AccountGate'
import { AccountSettings, SettingsSkeleton } from './SettingsScreen'

vi.mock(import('./api'), async (original) => ({
  ...(await original()),
  getSession: vi.fn<typeof api.getSession>(),
}))

it('세션 확인 중에도 설정 제목과 닫기 버튼을 표시한다', async () => {
  vi.mocked(api.getSession).mockImplementation(() => new Promise(() => {}))
  const onHome = vi.fn()
  const { user } = renderWithProviders(
    <AccountGate fallback={<SettingsSkeleton onHome={onHome} />}>{() => null}</AccountGate>,
  )
  expect(screen.getByRole('heading', { name: '설정' })).toBeVisible()
  expect(screen.getByRole('status', { name: '설정 불러오는 중' })).toBeVisible()
  expect(screen.queryByText(/불러오는 중/)).toBeNull()
  await user.click(screen.getByRole('button', { name: '닫기' }))
  expect(onHome).toHaveBeenCalledOnce()
})

it('설정을 받은 뒤에는 아직 받지 못한 닉네임 자리만 로딩 상태로 둔다', async () => {
  const preferences = { hour: 9, notifications: true }
  vi.spyOn(api, 'readPreferences').mockResolvedValue(preferences)
  let resolveName!: (value: string) => void
  vi.spyOn(api, 'readNickname').mockReturnValue(
    new Promise((resolve) => {
      resolveName = resolve
    }),
  )
  renderWithProviders(
    <AccountSettings
      account={{ provider: 'apple', preferences }}
      onTopicChanged={vi.fn()}
      onNicknameChanged={vi.fn()}
      onHome={vi.fn()}
      onEdit={vi.fn()}
      onWithdraw={vi.fn()}
      onExit={vi.fn()}
    />,
  )
  expect(screen.getByRole('status', { name: '설정 불러오는 중' })).toBeVisible()
  expect(await screen.findByRole('switch', { name: '새 아이디어 알림' })).toBeChecked()
  expect(screen.getByRole('status', { name: '닉네임 불러오는 중' })).toBeVisible()
  expect(screen.queryByText(/불러오는 중/)).toBeNull()
  resolveName('뜰각러')
  expect(await screen.findByText('뜰각러')).toBeVisible()
  expect(screen.queryByRole('status', { name: '닉네임 불러오는 중' })).toBeNull()
})
