import type { ReactNode } from 'react'
import type { Idea } from '@/features/idea'
import { formatMonthDay } from '@/shared/lib/date'
import { Icon } from '@/shared/ui/icon/Icon'
import { StepNumber } from './StepNumber'

interface IdeaBodyProps {
  idea: Idea
  onOpenSources: () => void
}

/** 상세 본문: 무슨 일이야? → 뭐가 불편한데? → 이걸 만들면 뜰각 → 추천 기능 */
export function IdeaBody({ idea, onOpenSources }: IdeaBodyProps) {
  return (
    <>
      <StorySection title={`${idea.keyword}, 무슨 일이야?`} text={idea.happening}>
        {idea.sources.length > 0 && (
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={onOpenSources}
            className="relative flex items-center gap-1 self-start rounded-sm text-body-3 text-fg-tertiary outline-none before:absolute before:-inset-3 before:content-[''] focus-visible:ring-2 focus-visible:ring-gray-900"
          >
            참고한 글{' '}
            <span className="flex items-center gap-0.5">
              {idea.sources.length}
              {/* 12px로 줄여도 피그마처럼 선 굵기를 1.5px로 둔다 */}
              <Icon name="chevron-forward" size={12} className="[&_path]:stroke-3" />
            </span>
          </button>
        )}
      </StorySection>
      <StorySection title="그래서 뭐가 불편한데?" text={idea.pain} />
      <Insight name={idea.name} solution={idea.solution} />
      <Features features={idea.features} />
    </>
  )
}

/** 피그마 Intro. 홈에서 이어질 때는 라임이 위에서 내려오고 글이 뒤따라 나타난다 */
export function Cover({ idea }: { idea: Idea }) {
  return (
    <section className="relative isolate flex min-h-[270px] flex-col items-start justify-end gap-2 px-5 pt-1 pb-5">
      <span
        aria-hidden
        className="absolute inset-0 -z-10 origin-top bg-linear-to-b from-lime to-white blooming:animate-bloom-fall"
      />
      <p className="rounded-lg bg-black px-2 py-1 text-body-2 text-lime blooming:animate-bloom-appear">
        #{idea.keyword}
      </p>
      <div className="flex w-full items-end blooming:animate-bloom-appear">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="text-big text-fg-primary">{idea.name}</h1>
          <p className="px-1 text-body-1 text-fg-secondary">{idea.hook}</p>
        </div>
        <time dateTime={idea.date} className="shrink-0 px-1 text-caption text-fg-tertiary">
          {formatMonthDay(idea.date)}
        </time>
      </div>
    </section>
  )
}

/** 피그마 content 2 section. 왼쪽에 라임 줄이 있는 본문 */
function StorySection({
  title,
  text,
  children,
}: {
  title: string
  text: string
  children?: ReactNode
}) {
  return (
    <section className="flex flex-col gap-4 p-7">
      <h2 className="text-head-2-s text-fg-primary">{title}</h2>
      <div className="flex gap-4">
        <span aria-hidden className="w-1 shrink-0 rounded-full bg-lime" />
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <p className="text-body-1 leading-[26px] text-fg-secondary">{text}</p>
          {children}
        </div>
      </div>
    </section>
  )
}

/** 피그마 insight section. 아이디어 이름의 마지막 낱말만 라임색으로 칠한다 */
function Insight({ name, solution }: Pick<Idea, 'name' | 'solution'>) {
  const words = name.split(' ')
  const last = words.pop()
  return (
    <section className="flex flex-col gap-4 px-7 py-10">
      <h2 className="text-head-2-s text-fg-primary">이걸 만들면 뜰각</h2>
      <div className="flex min-h-36 flex-col gap-3 rounded-xl bg-real-white px-5 py-6 shadow-card">
        <div className="flex items-start gap-1">
          <span
            aria-hidden
            className="mt-[5px] flex size-6 shrink-0 items-center justify-center rounded-full bg-real-black text-fg-white"
          >
            <Icon name="lightbulb" size={16} />
          </span>
          <p className="text-head-1 text-fg-primary">
            {words.length > 0 && `${words.join(' ')} `}
            <span className="inline-block bg-lime">{last}</span>
          </p>
        </div>
        <p className="px-1 text-body-2 text-fg-secondary">{solution}</p>
      </div>
    </section>
  )
}

/** 피그마 function recommand section */
function Features({ features }: Pick<Idea, 'features'>) {
  return (
    <section className="p-7">
      <p className="text-body-2 text-fg-tertiary">이렇게 만들어 보세요</p>
      <h2 className="mt-1 text-head-2-s text-fg-primary">뜰각이 추천하는 핵심 기능</h2>
      <ol className="mt-4 py-3">
        {features.map(({ name, reason }, index) => (
          <li key={name} className="group flex min-h-[104px] gap-5 last:min-h-[68px]">
            <div className="flex flex-col items-center">
              <StepNumber step={index + 1} />
              <span aria-hidden className="w-1 flex-1 bg-gray-900 group-last:hidden" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5 pb-[26px] group-last:pb-0">
              <h3 className="text-head-2 text-fg-primary">{name}</h3>
              <p className="text-body-2 text-fg-tertiary">{reason}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
