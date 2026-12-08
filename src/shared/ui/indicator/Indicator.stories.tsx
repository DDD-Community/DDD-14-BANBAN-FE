import type { Meta, StoryObj } from '@storybook/react-vite'
import { Indicator } from './Indicator'

const meta = {
  title: 'shared/ui/Indicator',
  component: Indicator,
  args: { count: 3, current: 0 },
  argTypes: {
    count: { control: { type: 'range', min: 2, max: 8 }, description: '전체 장 수' },
    current: { control: { type: 'range', min: 0, max: 7 }, description: '현재 장 (0부터)' },
  },
} satisfies Meta<typeof Indicator>

export default meta
type Story = StoryObj<typeof meta>

/** 피그마 Status=1·2·3 */
export const AllStatus: Story = {
  name: '전체 상태 (피그마 비교)',
  render: (args) => (
    <div className="flex flex-col gap-4">
      {[0, 1, 2].map((current) => (
        <Indicator key={current} {...args} current={current} />
      ))}
    </div>
  ),
}

export const Playground: Story = { name: '직접 바꿔 보기' }
