import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon, iconNames } from './Icon'

const meta = {
  title: 'shared/ui/Icon',
  component: Icon,
  args: { name: 'setting' },
  argTypes: { name: { control: 'select', options: iconNames } },
} satisfies Meta<typeof Icon>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** 아이콘 색은 부모 글자 색을 따른다 */
export const AllIcons: Story = {
  render: () => (
    <div className="grid grid-cols-6 gap-6 text-gray-900">
      {iconNames.map((name) => (
        <div key={name} className="flex flex-col items-center gap-2">
          <Icon name={name} />
          <span className="text-caption tracking-normal text-fg-tertiary">{name}</span>
        </div>
      ))}
    </div>
  ),
}

/** 채워진 북마크(라임)는 이미지 위에서 쓴다 */
export const OnImage: Story = {
  render: () => (
    <div className="flex size-24 items-center justify-center bg-gray-500 text-real-white">
      <Icon name="bookmark-filled" className="text-lime drop-shadow-[0_1px_1px_rgb(0_0_0/0.25)]" />
    </div>
  ),
}
