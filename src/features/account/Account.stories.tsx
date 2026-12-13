import type { Meta, StoryObj } from '@storybook/react-vite'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { expect, fn } from 'storybook/test'
import { OnboardingScreen } from './OnboardingScreen'
import { SettingsScreen } from './SettingsScreen'
import { LoginScreen } from './LoginScreen'
import type { Preferences } from './model'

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
export const Settings: Story = {
  name: '설정',
  render: () => (
    <SettingsScreen preferences={preferences} onEdit={fn()} onExit={fn()} onHome={fn()} />
  ),
}
export const LogoutDialog: Story = {
  ...Settings,
  name: '로그아웃 확인',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '로그아웃' }))
  },
}
export const Time: Story = {
  name: '알림 시간 변경',
  render: () => (
    <SettingsScreen
      edit="hour"
      preferences={preferences}
      onEdit={fn()}
      onHome={fn()}
      onExit={fn()}
    />
  ),
}
