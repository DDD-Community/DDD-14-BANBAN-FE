import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { iconNames } from '../icon/Icon'
import { Button } from './Button'

const iconControl = {
  control: 'select',
  options: [undefined, ...iconNames],
  labels: { undefined: '(없음)' },
} as const

const meta = {
  title: 'shared/ui/Button',
  component: Button,
  args: {
    children: '다음',
    variant: 'primary',
    size: 'large',
    fullWidth: true,
    disabled: false,
    leftIcon: undefined,
    rightIcon: undefined,
    onClick: fn(),
  },
  argTypes: {
    children: { control: 'text', description: '버튼 글자' },
    variant: {
      control: 'inline-radio',
      options: ['primary', 'black', 'tertiary', 'outline', 'kakao'],
    },
    size: { control: 'inline-radio', options: ['large', 'medium'] },
    leftIcon: iconControl,
    rightIcon: iconControl,
    asChild: { table: { disable: true } },
  },
  // 기본 틀: 실제 화면 폭(393) - 좌우 여백 20씩. 스토리에서 parameters.frameWidth로 바꾼다
  parameters: { frameWidth: 353 },
  decorators: [
    (Story, { parameters }) => (
      <div style={{ width: parameters.frameWidth as number | 'auto' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

/** Controls에서 종류·크기·아이콘·글자를 바꿔 보세요. */
export const Playground: Story = { name: '직접 바꿔 보기' }

const variants = ['primary', 'black', 'tertiary', 'outline', 'kakao'] as const

/** 피그마 Button Large·Medium과 같은 배치(너비 293px). 마지막 줄은 Disabled. */
export const AllVariants: Story = {
  name: '전체 종류 (피그마 비교)',
  // 스토리 데코레이터는 meta 것을 덮지 않고 겹치므로, 틀 너비를 끄는 방식으로 넓힌다
  parameters: { frameWidth: 'auto' },
  render: (args) => (
    <div className="flex gap-10">
      {(['large', 'medium'] as const).map((size) => (
        <div key={size} className="flex w-[293px] shrink-0 flex-col gap-5">
          {variants.map((variant) => (
            <Button key={variant} {...args} variant={variant} size={size} disabled={false} />
          ))}
          <Button {...args} size={size} disabled />
        </div>
      ))}
    </div>
  ),
  args: { leftIcon: 'kakao-talk', rightIcon: 'kakao-talk' },
}

export const Disabled: Story = { name: '비활성화', args: { disabled: true } }

/** 글자만큼만 차지하는 버튼 */
export const Hug: Story = { name: '내용 너비 (fullWidth 끔)', args: { fullWidth: false } }

export const KakaoLogin: Story = {
  name: '카카오로 시작하기',
  args: { variant: 'kakao', children: '카카오로 시작하기', leftIcon: 'kakao' },
}

/** 링크(<a>)에 버튼 모양을 입힐 때 asChild를 쓴다. */
export const AsLink: Story = {
  name: '링크로 쓰기 (asChild)',
  render: (args) => (
    <Button {...args} asChild>
      <a href="#archive">보관함 가기</a>
    </Button>
  ),
}
