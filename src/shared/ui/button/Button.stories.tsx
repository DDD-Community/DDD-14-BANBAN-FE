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
      options: ['primary', 'black', 'tertiary', 'outline', 'kakao', 'naver'],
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

const variants = ['primary', 'black', 'tertiary', 'outline', 'kakao', 'naver'] as const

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

/**
 * 로그인 화면에서 쓰는 소셜 로그인 버튼 4종. 코드 그대로 복사해 쓰면 된다.
 * 네이버·애플·구글은 시안이 나오기 전이라 각 회사 로그인 가이드 색을 따랐다.
 */
export const SocialLogin: Story = {
  name: '소셜 로그인',
  render: (args) => (
    <div className="flex flex-col gap-3">
      <Button {...args} variant="kakao" leftIcon="kakao">
        카카오로 시작하기
      </Button>
      <Button {...args} variant="naver" leftIcon="naver">
        네이버로 시작하기
      </Button>
      <Button {...args} variant="black" leftIcon="apple">
        Apple로 시작하기
      </Button>
      <Button {...args} variant="outline" leftIcon="google">
        Google로 시작하기
      </Button>
    </div>
  ),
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
