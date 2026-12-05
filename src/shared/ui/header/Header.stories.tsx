import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { IconButton } from '../icon-button/IconButton'
import { Header, HeaderTextButton } from './Header'

const meta = {
  title: 'shared/ui/Header',
  component: Header,
  args: { title: '제목', onBack: fn() },
  decorators: [
    (Story) => (
      <div className="w-[393px] bg-real-white">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Header>

export default meta
type Story = StoryObj<typeof meta>

/** 피그마 Header=Default */
export const Default: Story = {
  args: {
    actions: (
      <>
        <HeaderTextButton>보관함</HeaderTextButton>
        <IconButton icon="setting" label="설정" />
      </>
    ),
  },
}

/** 피그마 Header=Middle Align */
export const MiddleAlign: Story = {
  args: { align: 'center', actions: <HeaderTextButton>보관함</HeaderTextButton> },
}

export const TitleOnly: Story = { args: { onBack: undefined } }
