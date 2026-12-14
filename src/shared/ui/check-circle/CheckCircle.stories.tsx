import type { Meta, StoryObj } from '@storybook/react-vite'
import { CheckCircle } from './CheckCircle'

const meta = {
  title: 'shared/ui/CheckCircle',
  component: CheckCircle,
  args: { checked: true },
  argTypes: { checked: { name: '선택됨' } },
} satisfies Meta<typeof CheckCircle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: '직접 바꿔 보기' }

/** 피그마 Check/selected·Check/empty를 사진 위에 올렸을 때 */
export const OnImage: Story = {
  name: '이미지 위 (보관함 편집)',
  render: () => (
    <div className="flex gap-4 rounded bg-gray-700 p-6">
      <CheckCircle checked />
      <CheckCircle checked={false} />
    </div>
  ),
}
