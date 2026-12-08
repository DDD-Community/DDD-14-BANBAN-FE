import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { iconNames, type IconName } from '../icon/Icon'
import { IconButton } from '../icon-button/IconButton'
import { Header, HeaderTextButton } from './Header'

/**
 * Header는 오른쪽 영역을 actions에 자유롭게 넣는 구조라, 스토리에서는
 * 피그마 속성(Left Icon·Right Lable·Right Icon)과 같은 이름의 Controls로 조합해 보여 준다.
 */
type StoryArgs = ComponentProps<typeof Header> & {
  showBack: boolean
  rightLabel: string
  rightIcon: IconName | undefined
}

const meta = {
  title: 'shared/ui/Header',
  component: Header,
  args: {
    title: '제목',
    align: 'left',
    showBack: true,
    rightLabel: '보관함',
    rightIcon: 'setting',
    onBack: fn(),
  },
  argTypes: {
    title: { control: 'text' },
    align: {
      control: 'inline-radio',
      options: ['left', 'center'],
      labels: { left: '왼쪽 (Default)', center: '가운데 (Middle Align)' },
    },
    showBack: { name: '뒤로 가기 버튼', table: { category: '피그마 속성' } },
    backIcon: {
      name: '왼쪽 버튼 모양',
      control: 'inline-radio',
      options: ['back', 'close'],
      labels: { back: '뒤로 (<)', close: '닫기 (X)' },
    },
    rightLabel: {
      name: '오른쪽 글자 버튼',
      description: '비우면 숨긴다',
      table: { category: '피그마 속성' },
    },
    rightIcon: {
      name: '오른쪽 아이콘 버튼',
      control: 'select',
      options: [undefined, ...iconNames],
      labels: { undefined: '(없음)' },
      table: { category: '피그마 속성' },
    },
    actions: { table: { disable: true } },
    titleAs: { control: 'inline-radio', options: ['h1', 'h2', 'p'] },
  },
  decorators: [
    (Story) => (
      <div className="w-[393px] bg-real-white">
        <Story />
      </div>
    ),
  ],
  render: ({ showBack, rightLabel, rightIcon, onBack, ...args }) => (
    <Header
      {...args}
      onBack={showBack ? onBack : undefined}
      actions={
        (rightLabel || rightIcon) && (
          <>
            {rightLabel && <HeaderTextButton>{rightLabel}</HeaderTextButton>}
            {rightIcon && <IconButton icon={rightIcon} label={rightIcon} />}
          </>
        )
      }
    />
  ),
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

/** 피그마 Header=Default */
export const Default: Story = { name: '왼쪽 제목 (Default)' }

/** 피그마 Header=Middle Align */
export const MiddleAlign: Story = {
  name: '가운데 제목 (Middle Align)',
  args: { align: 'center', rightIcon: undefined },
}

/** 카드뉴스 넘겨보기 — 왼쪽 닫기, 오른쪽 저장 */
export const Close: Story = {
  name: '닫기 버튼 (카드뉴스)',
  args: { title: '', backIcon: 'close', rightLabel: '', rightIcon: 'bookmark-line' },
}

export const TitleOnly: Story = {
  name: '제목만',
  args: { showBack: false, rightLabel: '', rightIcon: undefined },
}

export const LongTitle: Story = {
  name: '긴 제목 (말줄임)',
  args: { title: '아주 긴 화면 제목이 들어오면 한 줄에서 말줄임표로 잘린다' },
}
