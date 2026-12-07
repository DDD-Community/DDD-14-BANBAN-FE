import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon, iconNames } from './Icon'

/**
 * 아이콘 그림. 누를 수 없다 — 누르는 아이콘은 IconButton, 글자와 함께 쓰면 Button의 leftIcon/rightIcon을 쓴다.
 */
const meta = {
  title: 'shared/ui/Icon',
  component: Icon,
  args: { name: 'setting' },
  argTypes: {
    name: { control: 'select', options: iconNames },
    size: { control: { type: 'number', min: 12, max: 64 }, description: '비우면 피그마 원본 크기' },
    label: {
      description:
        '아이콘만으로 뜻을 전할 때 스크린 리더가 읽을 이름. 버튼 안이면 버튼에 이름을 준다',
    },
  },
} satisfies Meta<typeof Icon>

export default meta
type Story = StoryObj<typeof meta>

/** Controls에서 아이콘 이름·크기를 바꿔 보세요. 색은 부모 글자 색(text-*)을 따른다. */
export const Playground: Story = { name: '직접 바꿔 보기' }

/** 아이콘 색은 부모 글자 색을 따른다 */
export const AllIcons: Story = {
  name: '전체 아이콘',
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

/** 썸네일 사진 위처럼 어두운 배경에 올릴 때 — 저장된 북마크는 라임색으로 채운다 */
export const OnImage: Story = {
  name: '어두운 배경 위 (저장된 북마크)',
  render: () => (
    <div className="flex size-24 items-center justify-center bg-gray-500 text-real-white">
      <Icon name="bookmark-filled" className="text-lime drop-shadow-[0_1px_1px_rgb(0_0_0/0.25)]" />
    </div>
  ),
}
