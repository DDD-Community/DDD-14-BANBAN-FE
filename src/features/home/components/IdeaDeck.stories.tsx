import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  devAiCardNews,
  entertainmentCardNews,
  foodCardNews,
  sportsCardNews,
  type IdeaCard,
} from '@/features/cardnews'
import { IdeaDeck } from './IdeaDeck'

const sample: IdeaCard[] = [devAiCardNews, foodCardNews, sportsCardNews, entertainmentCardNews].map(
  (card) => ({ ...card, saved: false }),
)

interface StoryArgs {
  count: number
}

/** 홈 화면 너비(393px, 좌우 여백 20px) 안에서 옆으로 넘겨 본다. 북마크를 누르면 상태가 바뀐다 */
const meta = {
  title: 'features/home/IdeaDeck',
  args: { count: 3 },
  argTypes: {
    count: { name: '카드 수', control: { type: 'range', min: 1, max: 4, step: 1 } },
  },
  decorators: [
    (Story) => (
      <div className="w-[393px] overflow-hidden px-5">
        <Story />
      </div>
    ),
  ],
  render: function Render({ count }) {
    const [ideas, setIdeas] = useState(sample)
    return (
      <IdeaDeck
        ideas={ideas.slice(0, count)}
        getHref={(idea) => `#${idea.id}`}
        onToggleSave={(target) =>
          setIdeas((list) =>
            list.map((idea) => (idea.id === target.id ? { ...idea, saved: !idea.saved } : idea)),
          )
        }
      />
    )
  },
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: '하루 3장 (피그마 비교)' }

export const Single: Story = { name: '1장 (인디케이터 없음)', args: { count: 1 } }
