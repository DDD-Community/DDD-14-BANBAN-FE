import type { Meta, StoryObj } from '@storybook/react-vite'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { expect, fn } from 'storybook/test'
import { OnboardingScreen } from './OnboardingScreen'
import { WithdrawalScreen } from './WithdrawalScreen'
import { SettingsScreen } from './SettingsScreen'
import { LoginScreen } from './LoginScreen'
import type { Preferences } from './model'
import type { EditField } from './settings-copy'

function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient())
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
const meta = {
  title: 'features/account/화면',
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <Providers>
        <Story />
      </Providers>
    ),
  ],
} satisfies Meta
export default meta
type Story = StoryObj<typeof meta>
const preferences: Preferences = { topic: 'game', purpose: 'trend', hour: 20, notifications: true }
export const Login: Story = { name: '로그인', render: () => <LoginScreen onLogin={fn()} /> }
export const Onboarding: Story = {
  name: '관심 분야 선택',
  render: () => <OnboardingScreen onDone={fn()} />,
  play: async ({ canvas, userEvent }) => {
    const next = canvas.getByRole('button', { name: '다음' })
    await expect(next).toBeDisabled()
    await userEvent.click(canvas.getByRole('radio', { name: '게임' }))
    await expect(next).toBeEnabled()
  },
}
function SettingsPreview({ initialEdit }: { initialEdit?: EditField }) {
  const [values, setValues] = useState(preferences)
  const [nickname, setNickname] = useState('뜰각러')
  const [edit, setEdit] = useState(initialEdit)
  const [withdraw, setWithdraw] = useState<'notice' | 'survey'>()
  if (withdraw)
    return (
      <WithdrawalScreen
        step={withdraw}
        onBack={() => setWithdraw(withdraw === 'survey' ? 'notice' : undefined)}
        onNext={() => setWithdraw('survey')}
        onComplete={fn()}
      />
    )
  return (
    <SettingsScreen
      preview
      preferences={values}
      nickname={nickname}
      persistNickname={(value) => {
        setNickname(value)
        return Promise.resolve()
      }}
      edit={edit}
      onEdit={setEdit}
      onWithdraw={() => setWithdraw('notice')}
      onExit={fn()}
      onHome={fn()}
      persist={(changes) => {
        setValues((previous) => ({ ...previous, ...changes }))
        return Promise.resolve()
      }}
    />
  )
}

export const Settings: Story = {
  name: '설정',
  render: () => <SettingsPreview />,
}
export const Topic: Story = {
  name: '관심 분야 변경',
  render: () => <SettingsPreview initialEdit="topic" />,
}
export const Purpose: Story = {
  name: '관심 유형 변경',
  render: () => <SettingsPreview initialEdit="purpose" />,
}
export const Time: Story = {
  name: '알림 시간 변경',
  render: () => <SettingsPreview initialEdit="hour" />,
}
export const Nickname: Story = {
  ...Settings,
  name: '닉네임 변경',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /닉네임/ }))
    await expect(canvas.getByRole('textbox', { name: '닉네임' })).toHaveValue('뜰각러')
  },
}
export const LogoutDialog: Story = {
  ...Settings,
  name: '로그아웃 확인',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '로그아웃' }))
  },
}

export const WithdrawalNotice: Story = {
  name: '탈퇴 안내',
  render: () => <WithdrawalScreen step="notice" onBack={fn()} onNext={fn()} onComplete={fn()} />,
}
export const WithdrawalSurvey: Story = {
  name: '탈퇴 설문',
  render: () => <WithdrawalScreen step="survey" onBack={fn()} onNext={fn()} onComplete={fn()} />,
}
