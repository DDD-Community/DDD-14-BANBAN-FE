import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { iconNames, type IconName } from '@/shared/ui/icon/Icon'
import { devAiIdea } from '../fixtures'
import { DetailBottomCTA } from './DetailBottomCTA'
import { KeywordCard } from './KeywordCard'
import { PostList } from './PostList'
import { DetailSection, MoreButton, TargetBox } from './Section'
import { SourceChip } from './SourceChip'
import { Stat, Stats } from './Stat'
import { StepList } from './StepList'
import { Tag } from './Tag'

/** 피그마 '전체보기 CardNews' 섹션의 작은 부품들 — 상세 화면(펼쳐보기)에서 쓴다. 각 스토리의 Controls에서 값을 바꿔 보세요. */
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

/** 02. Tag(KeyWord & Category) */
export const Tags: StoryObj<{ keyword: string; category: string }> = {
  name: '태그',
  args: { keyword: '#MCP', category: '개발 / AI도구' },
  render: ({ keyword, category }) => (
    <div className="flex gap-1">
      <Tag>{keyword}</Tag>
      <Tag>{category}</Tag>
    </div>
  ),
}

/** 03. Stat(s) */
export const StatPair: StoryObj<{
  leftLabel: string
  leftValue: string
  leftIcon: string
  rightLabel: string
  rightValue: string
  rightIcon: string
}> = {
  name: '지표 (Stat·Stats)',
  args: {
    leftLabel: '오늘 받은 별',
    leftValue: '2,300개',
    leftIcon: 'star',
    rightLabel: '뉴스',
    rightValue: '2,300건',
    rightIcon: 'folder',
  },
  argTypes: {
    leftIcon: { control: 'select', options: iconNames },
    rightIcon: { control: 'select', options: iconNames },
  },
  render: (args) => (
    <Stats>
      <Stat label={args.leftLabel} value={args.leftValue} icon={args.leftIcon as IconName} />
      <Stat label={args.rightLabel} value={args.rightValue} icon={args.rightIcon as IconName} />
    </Stats>
  ),
}

/** 03. Post / Post List */
export const Posts: StoryObj<{ posts: typeof devAiIdea.reactions.posts }> = {
  name: '반응 글 목록',
  args: { posts: devAiIdea.reactions.posts },
  argTypes: { posts: { control: 'object' } },
  render: ({ posts }) => <PostList posts={posts} />,
}

/** 04. Step / Step List */
export const Steps: StoryObj<{ steps: typeof devAiIdea.howToBuild.steps }> = {
  name: '만드는 순서',
  args: { steps: devAiIdea.howToBuild.steps },
  argTypes: { steps: { control: 'object' } },
  render: ({ steps }) => <StepList steps={steps} />,
}

export const Sources: StoryObj<{ summary: string }> = {
  name: '출처 칩',
  args: { summary: devAiIdea.sourceSummary },
  render: ({ summary }) => (
    <div className="bg-theme-dev-ai p-4">
      <SourceChip sources={devAiIdea.sources} summary={summary} />
    </div>
  ),
}

export const Keyword: StoryObj<typeof devAiIdea.keywordCard> = {
  name: '대표 항목 카드',
  args: devAiIdea.keywordCard,
  render: (args) => <KeywordCard {...args} />,
}

export const SectionWithTarget: StoryObj<{
  label: string
  title: string
  target: string
  moreCount: number
}> = {
  name: '섹션 제목·대상·더 보기',
  args: {
    label: '이렇게 만들어 보세요',
    title: '주말에 만드는 비교보드',
    target: '처음 MCP를 깔아보는 개발자',
    moreCount: 12,
  },
  render: ({ label, title, target, moreCount }) => (
    <DetailSection label={label} title={title} className="px-0">
      <TargetBox>{target}</TargetBox>
      <MoreButton>관련 글 {moreCount}개 더 보기</MoreButton>
    </DetailSection>
  ),
}

export const BottomCTA: StoryObj<{ saved: boolean }> = {
  name: '하단 저장·공유 버튼',
  args: { saved: false },
  decorators: [
    (Story) => (
      <div className="-mx-5 w-[393px]">
        <Story />
      </div>
    ),
  ],
  render: ({ saved }) => (
    <DetailBottomCTA saved={saved} onSave={fn()} onOpenArchive={fn()} onShare={fn()} />
  ),
}
