import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { devAiIdea } from '../fixtures'
import { DetailSpreadView } from './DetailSpreadView'

const meta = {
  title: 'features/detail/DetailSpreadView',
  component: DetailSpreadView,
  parameters: { layout: 'fullscreen' },
  args: {
    idea: devAiIdea,
    saved: false,
    onToggleSave: fn(),
    onShare: fn(),
    onBack: fn(),
    onViewModeChange: fn(),
    onMorePosts: fn(),
  },
  decorators: [
    (Story) => (
      <div className="mx-auto w-[393px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DetailSpreadView>

export default meta
type Story = StoryObj<typeof meta>

/** 피그마 '상세보기 AI 도구' */
export const DevAi: Story = {}
export const Sports: Story = { args: { idea: { ...devAiIdea, category: 'sports' } } }
export const Food: Story = { args: { idea: { ...devAiIdea, category: 'food' } } }
export const Entertainment: Story = { args: { idea: { ...devAiIdea, category: 'entertainment' } } }
