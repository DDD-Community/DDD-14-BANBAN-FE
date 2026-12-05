import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ViewToggle, type ViewMode } from './ViewToggle'

const meta = {
  title: 'shared/ui/ViewToggle',
  component: ViewToggle,
  args: { value: 'flip', onValueChange: fn(), tone: 'default' },
  render: function Render(args) {
    const [value, setValue] = useState<ViewMode>(args.value)
    return (
      <ViewToggle
        {...args}
        value={value}
        onValueChange={(next) => {
          setValue(next)
          args.onValueChange(next)
        }}
      />
    )
  },
} satisfies Meta<typeof ViewToggle>

export default meta
type Story = StoryObj<typeof meta>

export const Flip: Story = {}
export const Spread: Story = { args: { value: 'spread' } }

/** 이미지 위에 올릴 때 */
export const OnImage: Story = {
  args: { tone: 'image' },
  decorators: [
    (Story) => (
      <div className="bg-[linear-gradient(#9a90c8,#6f6a9e)] p-6">
        <Story />
      </div>
    ),
  ],
}
