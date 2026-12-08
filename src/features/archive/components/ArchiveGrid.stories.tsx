import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import {
  devAiCardNews,
  entertainmentCardNews,
  foodCardNews,
  sportsCardNews,
} from '@/features/cardnews'
import { ArchiveEmpty } from './ArchiveEmpty'
import { ArchiveGrid } from './ArchiveGrid'

const ideas = [devAiCardNews, sportsCardNews, foodCardNews, entertainmentCardNews].map((card) => ({
  ...card,
  saved: true,
}))

interface StoryArgs {
  editing: boolean
}

/** 보관함 2열. '편집 중'을 켜면 카드를 눌러 선택할 수 있다 */
const meta = {
  title: 'features/archive/ArchiveGrid',
  args: { editing: false },
  argTypes: { editing: { name: '편집 중' } },
  decorators: [
    (Story) => (
      <div className="w-[353px]">
        <Story />
      </div>
    ),
  ],
  render: function Render({ editing }) {
    const [selectedIds, setSelectedIds] = useState<string[]>([])
    return (
      <ArchiveGrid
        ideas={ideas}
        getHref={(idea) => `#${idea.id}`}
        editing={editing}
        selectedIds={selectedIds}
        onToggleSelect={(id) =>
          setSelectedIds((list) =>
            list.includes(id) ? list.filter((item) => item !== id) : [...list, id],
          )
        }
      />
    )
  },
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: '보관함 (피그마 비교)' }

export const Editing: Story = { name: '편집 → 선택', args: { editing: true } }

export const Empty: Story = {
  name: '비어 있음',
  render: () => <ArchiveEmpty onGoHome={fn()} />,
}
