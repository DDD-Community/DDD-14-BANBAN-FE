import { cn } from '@/shared/lib/cn'
import type { ViewMode } from '@/shared/ui/view-toggle/ViewToggle'
import { categoryLabel } from '@/shared/lib/category'
import type { IdeaDetail } from '../model'
import { DetailBottomCTA } from './DetailBottomCTA'
import { DetailHeader } from './DetailHeader'
import { InsightCard } from './InsightCard'
import { KeywordCard } from './KeywordCard'
import { PostList } from './PostList'
import { DetailSection, MoreButton, SectionGap, TargetBox } from './Section'
import { SourceChip } from './SourceChip'
import { Stat, Stats } from './Stat'
import { StepList } from './StepList'
import { Tag } from './Tag'

const heroBg = {
  'dev-ai': 'bg-theme-dev-ai',
  sports: 'bg-theme-sports',
  food: 'bg-theme-food',
  entertainment: 'bg-theme-entertainment',
} as const

/** 검색어 카드는 위 절반만 카테고리 색 위에 걸친다(피그마 시안) */
const halfHeroBg = {
  'dev-ai': 'from-theme-dev-ai',
  sports: 'from-theme-sports',
  food: 'from-theme-food',
  entertainment: 'from-theme-entertainment',
} as const

interface DetailSpreadViewProps {
  idea: IdeaDetail
  saved: boolean
  onToggleSave: () => void
  onOpenArchive: () => void
  /** 없으면 공유 버튼을 숨긴다 */
  onShare?: () => void
  onBack: () => void
  onViewModeChange: (mode: ViewMode) => void
  onMorePosts: () => void
}

/**
 * 피그마 '상세보기 AI 도구' 외 3종 — 펼쳐보기(전체 스크롤) 화면.
 * 카테고리 색 배경(491px) 위에 제목 영역이 올라가고, 아래로 근거·반응·만드는 법이 이어진다.
 */
export function DetailSpreadView({
  idea,
  saved,
  onToggleSave,
  onOpenArchive,
  onShare,
  onBack,
  onViewModeChange,
  onMorePosts,
}: DetailSpreadViewProps) {
  return (
    <div className="relative min-h-dvh bg-real-white pb-[92px]">
      {/* 카테고리 색 배경은 고정 높이 대신 제목 영역 길이를 따라 늘어난다 */}
      <div className={cn('pt-[env(safe-area-inset-top)]', heroBg[idea.category])}>
        <DetailHeader
          viewMode="spread"
          onViewModeChange={onViewModeChange}
          onBack={onBack}
          saved={saved}
          onToggleSave={onToggleSave}
          onShare={onShare}
        />
      </div>

      <main>
        <div className={cn('flex flex-col gap-3 px-5 pt-[120px] pb-5', heroBg[idea.category])}>
          <div className="flex flex-col gap-2">
            <ul className="flex gap-1">
              <li>
                <Tag>{idea.keyword}</Tag>
              </li>
              <li>
                <Tag>{idea.categoryName ?? categoryLabel[idea.category]}</Tag>
              </li>
            </ul>
            {idea.hook && <p className="text-body-2 text-real-white">{idea.hook}</p>}
          </div>
          <div className="flex flex-col gap-7">
            <div className="flex flex-col gap-2 text-real-white">
              <h1 className="font-jalnan text-[24px] leading-7 tracking-[-0.002em]">
                {idea.title}
              </h1>
              <p className="text-body-1">
                {idea.ideaName !== idea.title && (
                  <>
                    {idea.ideaName}
                    <br />
                  </>
                )}
                {idea.summary}
              </p>
            </div>
            <SourceChip sources={idea.sources} summary={idea.sourceSummary} />
          </div>
        </div>

        <div
          className={cn(
            'bg-linear-to-b from-50% to-real-white to-50% px-5',
            halfHeroBg[idea.category],
          )}
        >
          <KeywordCard {...idea.keywordCard} />
        </div>

        <DetailSection label="왜 지금 뜰까?">
          <Stats>
            {idea.whyNow.stats.map((stat) => (
              <Stat key={stat.label} {...stat} />
            ))}
          </Stats>
          <InsightCard category={idea.category} {...idea.whyNow.insight} className="w-full" />
        </DetailSection>

        <DetailSection label="사람들 반응" title={idea.reactions.headline} gap={22}>
          <PostList posts={idea.reactions.posts} />
          {idea.reactions.moreCount > 0 && (
            <MoreButton onClick={onMorePosts}>
              관련 글 {idea.reactions.moreCount}개 더 보기
            </MoreButton>
          )}
        </DetailSection>

        <SectionGap />

        <DetailSection label="이렇게 만들어 보세요" title={idea.howToBuild.title}>
          {idea.howToBuild.target && <TargetBox>{idea.howToBuild.target}</TargetBox>}
          <StepList steps={idea.howToBuild.steps} />
        </DetailSection>

        <SectionGap />
      </main>

      <DetailBottomCTA
        saved={saved}
        onSave={onToggleSave}
        onOpenArchive={onOpenArchive}
        onShare={onShare}
        className="fixed inset-x-0 bottom-0 bg-real-white pb-[max(24px,env(safe-area-inset-bottom))]"
      />
    </div>
  )
}
