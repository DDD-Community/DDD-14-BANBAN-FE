import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ViewToggle, type ViewMode } from './ViewToggle'

const meta = {
  title: 'shared/ui/ViewToggle',
  component: ViewToggle,
  args: { value: 'flip', onValueChange: fn(), background: 'plain' },
  argTypes: {
    value: {
      control: 'inline-radio',
      options: ['flip', 'spread'],
      labels: { flip: '넘겨보기', spread: '펼쳐보기' },
    },
    background: {
      control: 'inline-radio',
      options: ['plain', 'image'],
      labels: { plain: '흰 배경', image: '사진·색 배경 위' },
    },
  },
  render: function Render(args) {
    const [value, setValue] = useState<ViewMode>(args.value)
    // Controls에서 value를 바꾸면 따라가고, 클릭으로도 바뀌게 한다
    const [synced, setSynced] = useState(args.value)
    if (synced !== args.value) {
      setSynced(args.value)
      setValue(args.value)
    }
    return (
      <div
        className={
          args.background === 'image' ? 'bg-[linear-gradient(#9a90c8,#6f6a9e)] p-6' : 'p-6'
        }
      >
        <ViewToggle
          {...args}
          value={value}
          onValueChange={(next) => {
            setValue(next)
            args.onValueChange(next)
          }}
        />
      </div>
    )
  },
} satisfies Meta<typeof ViewToggle>

export default meta
type Story = StoryObj<typeof meta>

/** 클릭하거나 Controls에서 바꿔 보세요. */
export const Playground: Story = { name: '직접 바꿔 보기' }

/** 피그마 '배경=기본' */
export const Plain: Story = { name: '흰 배경' }

/** 피그마 '배경=이미지-그림자' — 상세 화면처럼 사진·카테고리 색 배경 위에 올릴 때 */
export const OnImage: Story = { name: '사진·색 배경 위', args: { background: 'image' } }
