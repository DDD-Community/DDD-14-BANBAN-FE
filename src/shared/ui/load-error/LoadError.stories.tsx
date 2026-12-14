import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { LoadError } from './LoadError'

const meta = {
  title: 'shared/ui/LoadError',
  component: LoadError,
  args: { message: '오늘의 아이디어를 불러오지 못했어요', onRetry: fn() },
  argTypes: { message: { name: '문구' }, retryLabel: { name: '버튼 문구' } },
  decorators: [
    (Story) => (
      <div className="w-[353px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LoadError>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: '다시 시도' }

export const GoHome: Story = {
  name: '홈으로 (없는 아이디어)',
  args: { message: '지난 아이디어라 볼 수 없어요', retryLabel: '홈으로' },
}
