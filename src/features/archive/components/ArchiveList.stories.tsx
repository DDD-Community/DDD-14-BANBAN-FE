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
import { ArchiveList } from './ArchiveList'

const ideas = [devAiCardNews, sportsCardNews, foodCardNews, entertainmentCardNews].map((card) => ({
  ...card,
  saved: true,
}))

interface StoryArgs {
  editing: boolean
}

/** 보관함 목록. '편집 중'을 켜면 카드를 눌러 선택할 수 있다 */
const meta = {
  title: 'features/archive/ArchiveList',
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
      <ArchiveList
        label="저장한 아이디어"
        entries={ideas.map((idea) => ({
          id: idea.id,
          title: idea.ideaName,
          keyword: idea.keyword,
          description: idea.hook,
          href: `#${idea.id}`,
        }))}
        deleting={false}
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
  render: () => <ArchiveEmpty tab="ideas" onGoHome={fn()} />,
}

export const EmptyComments: Story = {
  name: '내가 쓴 댓글 모두 삭제',
  render: () => <ArchiveEmpty tab="comments" onGoHome={fn()} />,
}
