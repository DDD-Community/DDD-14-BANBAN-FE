import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { Category } from '@/shared/lib/category'
import {
  devAiCardNews,
  entertainmentCardNews,
  foodCardNews,
  sportsCardNews,
} from '../fixtures/cardNews'
import { CardNewsViewer } from './CardNewsViewer'

const samples: Record<Category, typeof devAiCardNews> = {
  'dev-ai': devAiCardNews,
  food: foodCardNews,
  sports: sportsCardNews,
  entertainment: entertainmentCardNews,
}

interface StoryArgs {
  category: Category
  saved: boolean
}

/** 393px 화면에서 넘겨 본다. 저장 버튼을 누르면 상태와 토스트가 바뀐다 */
const meta = {
  title: 'features/cardnews/CardNewsViewer',
  args: { category: 'dev-ai', saved: false },
  argTypes: {
    category: { name: '템플릿', control: 'select', options: Object.keys(samples) },
    saved: { name: '처음 저장 상태' },
  },
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div className="mx-auto w-[393px]">
        <Story />
      </div>
    ),
  ],
  render: function Render({ category, saved: initialSaved }) {
    const [saved, setSaved] = useState(initialSaved)
    return (
      <CardNewsViewer
        key={category}
        idea={{ ...samples[category], saved }}
        onClose={fn()}
        onOpenArchive={fn()}
        onViewModeChange={fn()}
        onToggleSave={setSaved}
      />
    )
  },
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: '상세화면 1~5 (피그마 비교)' }

export const Saved: Story = { name: '저장된 상태', args: { saved: true } }
