import type { Meta, StoryObj } from '@storybook/react-vite'
import { Chip } from './Chip'

const meta = {
  title: 'shared/ui/Chip',
  component: Chip,
  args: { children: '다음', variant: 'primary', disabled: false },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['primary', 'black', 'tertiary', 'outline', 'translucent'],
      description: 'translucent: 사진 위에 올리는 반투명 칩(피그마 Opacity 50)',
    },
    children: { control: 'text' },
    asChild: { table: { disable: true } },
  },
} satisfies Meta<typeof Chip>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = { name: '직접 바꿔 보기' }

/** 피그마 Chips 순서: Primary·Black·Tertiary·Disabled·Outline·Opacity 50 */
export const AllVariants: Story = {
  name: '전체 종류 (피그마 비교)',
  render: () => (
    <div className="flex items-center gap-4 bg-gray-50 p-4">
      <Chip variant="primary">다음</Chip>
      <Chip variant="black">다음</Chip>
      <Chip variant="tertiary">다음</Chip>
      <Chip disabled>다음</Chip>
      <Chip variant="outline">다음</Chip>
      <Chip variant="translucent">다음</Chip>
    </div>
  ),
}

/** 누를 수 없는 태그로 쓸 때 */
export const AsTag: Story = {
  name: '태그로 쓰기 (asChild)',
  render: () => (
    <Chip variant="black" asChild>
      <span>AI</span>
    </Chip>
  ),
}
