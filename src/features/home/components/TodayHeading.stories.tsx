import type { Meta, StoryObj } from '@storybook/react-vite'
import { interestLabel, type InterestCategory } from '@/shared/lib/category'
import { NextIdeaCountdown } from './NextIdeaCountdown'
import { TodayHeading } from './TodayHeading'

const meta = {
  title: 'features/home/TodayHeading',
  component: TodayHeading,
  args: { date: '2026-11-24', interest: 'DEV_AI' },
  argTypes: {
    date: { name: '날짜 (YYYY-MM-DD)' },
    interest: {
      name: '관심 분야',
      control: 'select',
      options: Object.keys(interestLabel) satisfies string[] as InterestCategory[],
    },
  },
  decorators: [
    (Story) => (
      <div className="w-[353px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TodayHeading>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: '직접 바꿔 보기' }

/** 피그마 홈 상단 — 제목과 카운트다운을 24px 간격으로 */
export const WithCountdown: Story = {
  name: '카운트다운과 함께 (피그마 비교)',
  render: (args) => (
    <div className="flex flex-col gap-6">
      <TodayHeading {...args} />
      <NextIdeaCountdown target={new Date(Date.now() + 83_560_000).toISOString()} />
    </div>
  ),
}
