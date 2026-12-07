import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { devAiIdea } from '../fixtures'
import { DetailBottomCTA } from './DetailBottomCTA'
import { KeywordCard } from './KeywordCard'
import { PostItem, PostList } from './PostList'
import { DetailSection, MoreButton, TargetBox } from './Section'
import { SourceChip } from './SourceChip'
import { Stat, Stats } from './Stat'
import { StepList } from './StepList'
import { Tag } from './Tag'

/** 피그마 '전체보기 CardNews' 섹션의 작은 부품들 — 상세 화면(펼쳐보기)에서 쓴다. */
const meta = {
  title: 'features/detail/Parts',
  decorators: [
    (Story) => (
      <div className="w-[353px] bg-real-white">
        <Story />
      </div>
    ),
  ],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** 02. Tag(KeyWord & Category) */
export const Tags: Story = {
  render: () => (
    <div className="flex gap-1">
      <Tag>#MCP</Tag>
      <Tag>개발 / AI도구</Tag>
    </div>
  ),
}

/** 03. Stat(s) */
export const Stat_s: Story = {
  name: 'Stat(s)',
  render: () => (
    <div className="flex flex-col gap-10">
      <dl className="w-[172.5px]">
        <Stat label="오늘 받은 별" value="2,300개" icon="star" />
      </dl>
      <Stats>
        <Stat label="오늘 받은 별" value="2,300개" icon="star" />
        <Stat label="뉴스" value="2,300건" icon="folder" />
      </Stats>
    </div>
  ),
}

/** 03. Post / Post List */
export const Posts: Story = {
  render: () => (
    <div className="flex flex-col gap-10">
      <ul>
        <PostItem post={devAiIdea.reactions.posts[0]!} />
      </ul>
      <PostList posts={devAiIdea.reactions.posts} />
    </div>
  ),
}

/** 04. Step / Step List */
export const Steps: Story = {
  render: () => <StepList steps={devAiIdea.howToBuild.steps} />,
}

export const Sources: Story = {
  render: () => (
    <div className="bg-theme-dev-ai p-4">
      <SourceChip sources={devAiIdea.sources} summary={devAiIdea.sourceSummary} />
    </div>
  ),
}

export const Keyword: Story = {
  render: () => <KeywordCard {...devAiIdea.keywordCard} />,
}

export const SectionWithTarget: Story = {
  render: () => (
    <DetailSection label="이렇게 만들어 보세요" title="주말에 만드는 비교보드" className="px-0">
      <TargetBox>처음 MCP를 깔아보는 개발자</TargetBox>
      <MoreButton>관련 글 12개 더 보기</MoreButton>
    </DetailSection>
  ),
}

export const BottomCTA: Story = {
  decorators: [
    (Story) => (
      <div className="-mx-5 w-[393px]">
        <Story />
      </div>
    ),
  ],
  render: () => <DetailBottomCTA saved={false} onToggleSave={fn()} onShare={fn()} />,
}
