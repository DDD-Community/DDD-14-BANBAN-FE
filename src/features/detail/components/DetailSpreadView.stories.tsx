import { useState, type ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import {
  CardNewsViewer,
  devAiCardNews,
  entertainmentCardNews,
  foodCardNews,
  sportsCardNews,
} from '@/features/cardnews'
import type { Category } from '@/shared/lib/category'
import type { ViewMode } from '@/shared/ui/view-toggle/ViewToggle'
import { devAiIdea } from '../fixtures'
import { fromIdeaCard } from '../lib/fromIdeaCard'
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

const cardNewsSamples = {
  'dev-ai': devAiCardNews,
  food: foodCardNews,
  sports: sportsCardNews,
  entertainment: entertainmentCardNews,
}

/**
 * 앱 상세 화면과 같은 흐름. 헤더의 넘겨보기·펼쳐보기를 눌러 두 시안을 오가며 본다.
 * 펼쳐보기 내용은 같은 카드뉴스 데이터로 채운다.
 */
export const SwitchView: Story = {
  name: '보기 전환 (넘겨보기 ↔ 펼쳐보기)',
  render: function Render({ category, saved: initialSaved }) {
    const [mode, setMode] = useState<ViewMode>('flip')
    const [saved, setSaved] = useState(initialSaved)
    const idea = { ...cardNewsSamples[category], saved }

    return mode === 'flip' ? (
      <CardNewsViewer
        key={category}
        idea={idea}
        onClose={fn()}
        onOpenArchive={fn()}
        onToggleSave={setSaved}
        onViewModeChange={setMode}
      />
    ) : (
      <DetailSpreadView
        idea={fromIdeaCard(idea)}
        saved={saved}
        onToggleSave={() => setSaved(!saved)}
        onOpenArchive={fn()}
        onShare={fn()}
        onBack={fn()}
        onViewModeChange={setMode}
        onMorePosts={fn()}
      />
    )
  },
}
