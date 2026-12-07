import type { Meta, StoryObj } from '@storybook/react-vite'
import { InsightCard } from './InsightCard'

const meta = {
  title: 'features/detail/InsightCard',
  component: InsightCard,
  args: {
    category: 'dev-ai',
    title: '정리해 주는 쪽이 이긴다',
    description: '새 MCP 서버가 매일 쏟아지면서 뭘 써야\n할지 모르겠다는 글이 느는 중',
  },
  argTypes: {
    category: { control: 'inline-radio', options: ['dev-ai', 'sports', 'food', 'entertainment'] },
  },
} satisfies Meta<typeof InsightCard>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** 피그마 Theme Insight Card 4종 */
export const AllCategories: Story = {
  render: (args) => (
    <div className="flex gap-6">
      {(['dev-ai', 'sports', 'food', 'entertainment'] as const).map((category) => (
        <InsightCard key={category} {...args} category={category} />
      ))}
    </div>
  ),
}
