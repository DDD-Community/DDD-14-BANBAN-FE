import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { iconNames } from '../icon/Icon'
import { IconButton } from './IconButton'

/**
 * 아이콘만 있는 '누를 수 있는' 버튼.
 * Icon은 그림만 그리고(누를 수 없음), IconButton은 그 위에 버튼 동작·스크린 리더 이름·44px 터치 영역을 더한다.
 */
const meta = {
  title: 'shared/ui/IconButton',
  component: IconButton,
  args: { icon: 'setting', label: '설정', disabled: false, onClick: fn() },
  argTypes: {
    icon: { control: 'select', options: iconNames },
    label: { description: '스크린 리더가 읽는 버튼 이름 (화면에는 안 보임)' },
  },
} satisfies Meta<typeof IconButton>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = { name: '직접 바꿔 보기' }
export const Disabled: Story = { name: '비활성화', args: { disabled: true } }

/** 점선은 실제로 눌리는 44px 영역(보이는 아이콘은 24px) */
export const TouchArea: Story = {
  name: '누르는 영역 보기',
  render: (args) => (
    <div className="p-6">
      <IconButton {...args} className="before:outline before:outline-dashed before:outline-red" />
    </div>
  ),
}
