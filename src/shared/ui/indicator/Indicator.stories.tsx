import type { Meta, StoryObj } from '@storybook/react-vite'
import { Indicator } from './Indicator'

const meta = {
  title: 'shared/ui/Indicator',
  component: Indicator,
  args: { count: 3, current: 0 },
  argTypes: { current: { control: { type: 'range', min: 0, max: 2 } } },
} satisfies Meta<typeof Indicator>

export default meta
type Story = StoryObj<typeof meta>

/** 피그마 Status=1·2·3 */
export const AllStatus: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      {[0, 1, 2].map((current) => (
        <Indicator key={current} {...args} current={current} />
      ))}
    </div>
  ),
}

export const Playground: Story = {}
