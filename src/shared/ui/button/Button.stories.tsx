import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '../icon/Icon'
import { Button } from './Button'

const meta = {
  title: 'shared/ui/Button',
  component: Button,
  args: { children: '다음', variant: 'primary', size: 'large', disabled: false },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['primary', 'black', 'tertiary', 'outline', 'kakao'],
    },
    size: { control: 'inline-radio', options: ['large', 'medium'] },
  },
  decorators: [
    (Story) => (
      <div className="w-[293px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = { args: { className: 'w-full' } }

const variants = ['primary', 'black', 'tertiary', 'outline', 'kakao'] as const

/** 피그마 Button Large·Medium 표와 같은 배치 (마지막 줄은 Disabled) */
export const AllVariants: Story = {
  render: () => (
    <div className="flex gap-10">
      {(['large', 'medium'] as const).map((size) => (
        <div key={size} className="flex w-[293px] flex-col gap-5">
          {variants.map((variant) => (
            <Button
              key={variant}
              variant={variant}
              size={size}
              className="w-full"
              leftIcon={<Icon name="kakao-talk" size={20} />}
              rightIcon={<Icon name="kakao-talk" size={20} />}
            >
              다음
            </Button>
          ))}
          <Button
            size={size}
            disabled
            className="w-full"
            leftIcon={<Icon name="kakao-talk" size={20} />}
            rightIcon={<Icon name="kakao-talk" size={20} />}
          >
            다음
          </Button>
        </div>
      ))}
    </div>
  ),
}

export const Disabled: Story = { args: { disabled: true, className: 'w-full' } }

export const KakaoLogin: Story = {
  args: {
    variant: 'kakao',
    className: 'w-full',
    children: '카카오로 시작하기',
    leftIcon: <Icon name="kakao" />,
  },
}
