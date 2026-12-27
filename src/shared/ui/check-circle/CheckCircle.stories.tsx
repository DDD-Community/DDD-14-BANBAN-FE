import type { Meta, StoryObj } from '@storybook/react-vite'
import { CheckCircle } from './CheckCircle'

const meta = {
  title: 'shared/ui/CheckCircle',
  component: CheckCircle,
  args: { checked: true, size: 24, tone: 'lime' },
  argTypes: {
    checked: { name: '선택됨' },
    size: { name: '크기', control: 'inline-radio', options: [20, 24] },
    tone: { name: '색', control: 'inline-radio', options: ['lime', 'black'] },
  },
} satisfies Meta<typeof CheckCircle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: '직접 바꿔 보기' }

/** 피그마 check box fill·empty(24px), 토스트 앞 체크(20px), 신고 이유의 검은 체크 */
export const Sizes: Story = {
  name: '상태·크기 (피그마 비교)',
  render: () => (
    <div className="flex items-center gap-4 p-6">
      <CheckCircle checked />
      <CheckCircle checked={false} />
      <CheckCircle checked size={20} />
      <CheckCircle checked tone="black" />
    </div>
  ),
}
