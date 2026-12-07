import type { Meta, StoryObj } from '@storybook/react-vite'
import { ProgressBar } from './ProgressBar'

const meta = {
  title: 'shared/ui/ProgressBar',
  component: ProgressBar,
  args: { total: 4, current: 1 },
  decorators: [
    (Story) => (
      <div className="w-[353px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProgressBar>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** 피그마 Progress Bar 4단계 (Progress=1~4) */
export const FourSteps: Story = {
  render: () => (
    <div className="flex flex-col gap-10">
      {[1, 2, 3, 4].map((current) => (
        <ProgressBar key={current} total={4} current={current} />
      ))}
    </div>
  ),
}

/** 피그마 Progress Bar 3단계 */
export const ThreeSteps: Story = {
  render: () => (
    <div className="flex flex-col gap-10">
      {[1, 2, 3].map((current) => (
        <ProgressBar key={current} total={3} current={current} />
      ))}
    </div>
  ),
}
