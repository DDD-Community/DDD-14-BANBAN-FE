import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { Category } from '@/shared/lib/category'
import { devAiIdea } from '../fixtures'
import { DetailSpreadView } from './DetailSpreadView'

type StoryArgs = ComponentProps<typeof DetailSpreadView> & { category: Category }

const meta = {
  title: 'features/detail/DetailSpreadView',
  component: DetailSpreadView,
  parameters: { layout: 'fullscreen' },
  args: {
    category: 'dev-ai',
    idea: devAiIdea,
    saved: false,
    onToggleSave: fn(),
    onOpenArchive: fn(),
    onShare: fn(),
    onBack: fn(),
    onViewModeChange: fn(),
    onMorePosts: fn(),
  },
  argTypes: {
    category: {
      name: '카테고리 (상단 색·인사이트 카드)',
      control: 'inline-radio',
      options: ['dev-ai', 'sports', 'food', 'entertainment'],
    },
    idea: {
      name: '아이디어 데이터',
      control: 'object',
      description: '문구·게시글·단계를 직접 고쳐 볼 수 있다',
    },
  },
  decorators: [
    (Story) => (
      <div className="mx-auto w-[393px]">
        <Story />
      </div>
    ),
  ],
  render: ({ category, idea, ...args }) => (
    <DetailSpreadView {...args} idea={{ ...idea, category }} />
  ),
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

/** 피그마 '상세보기 AI 도구' — Controls에서 카테고리와 데이터를 바꿔 보세요. */
export const Playground: Story = { name: '직접 바꿔 보기' }
export const Saved: Story = { name: '저장됨', args: { saved: true } }
