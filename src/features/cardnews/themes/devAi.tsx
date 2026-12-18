import type { ReactNode } from 'react'
import {
  CoverBookmark,
  CoverImage,
  DetailLink,
  KeywordChip,
  PostLink,
  PostMeta,
} from '../components/parts'
import { RichText } from '../components/RichText'
import type { CardNewsTheme, CoverProps, SlideProps } from './types'

/**
 * 개발·AI 카드뉴스 — 검정 배경 + 라임 강조, 제목은 Gmarket Sans.
 * 피그마 '개발•AI 썸네일', '개발•AI 상세2~4'.
 */

function Cover({ data, mode, saved = false, onToggleSave, href }: CoverProps) {
  return (
    <div className="absolute inset-0 bg-real-black">
      {data.coverImage && (
        <>
          <CoverImage
            src={data.coverImage}
            fallback={data.coverFallback}
            className="absolute inset-0 size-full object-cover"
          />
          {/* 피그마 확정 썸네일: 사진 아래쪽이 검정으로 이어지게 */}
          <div className="absolute inset-0 bg-linear-to-b from-transparent from-25% via-real-black/75 via-55% to-real-black" />
        </>
      )}
      <div className="absolute bottom-0 left-0 flex w-full flex-col gap-5 p-[30px]">
        <div className="flex flex-col items-start gap-2">
          <KeywordChip>{data.keyword}</KeywordChip>
          <div className="flex w-full flex-col gap-1">
            {data.hook && <p className="truncate text-body-3 text-gray-300">{data.hook}</p>}
            <h3 className="line-clamp-3 text-big whitespace-pre-line text-white">
              <RichText value={data.title} emClassName="not-italic text-lime" />
            </h3>
          </div>
          <p className="max-w-full truncate px-1 text-body-2 text-white">💡 {data.ideaName}</p>
        </div>
        {mode === 'thumbnail' && href && (
          <DetailLink href={href} title={data.ideaName} className="text-white" />
        )}
      </div>
      {mode === 'thumbnail' && onToggleSave && (
        <CoverBookmark saved={saved} onToggle={onToggleSave} />
      )}
    </div>
  )
}

function Chip({ children }: { children: string }) {
  return (
    <span className="self-start rounded-[4.912px] bg-lime px-2 py-0.5 text-chips text-fg-primary">
      {children}
    </span>
  )
}

function SlideFrame({ children }: { children: ReactNode }) {
  return <div className="flex size-full flex-col bg-real-black p-[36.844px]">{children}</div>
}

function WhyNow({ data }: SlideProps) {
  const { whyNow } = data
  return (
    <SlideFrame>
      <div className="flex flex-1 flex-col justify-between">
        <div className="flex flex-col gap-5">
          <Chip>WHY NOW</Chip>
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2.5">
                <p className="text-body-2 text-white">{whyNow.metricLabel}</p>
                <p className="font-gmarket text-[56px] leading-normal font-bold tracking-[1px] text-lime">
                  {whyNow.value}
                </p>
              </div>
              <p className="text-caption text-fg-tertiary">{whyNow.source}</p>
            </div>
            <p className="text-[16px] leading-6 font-semibold tracking-[-0.01em] whitespace-pre-line text-white">
              <RichText value={whyNow.description} emClassName="not-italic text-lime" />
            </p>
          </div>
        </div>
        {whyNow.conclusion && (
          <p className="flex h-[74px] items-center rounded bg-white/20 px-3 text-head-2-b text-lime">
            = {whyNow.conclusion}
          </p>
        )}
      </div>
    </SlideFrame>
  )
}

function PeopleSay({ data }: SlideProps) {
  const { reactions } = data
  return (
    <SlideFrame>
      <div className="flex flex-col gap-5">
        <Chip>PEOPLE SAY</Chip>
        <h3 className="truncate font-gmarket text-[28px] leading-normal font-bold tracking-[1px] text-white">
          <RichText value={reactions.headline} emClassName="not-italic text-lime" />
        </h3>
        <ul className="flex flex-col gap-5">
          {reactions.posts.map((post) => (
            <li key={post.url}>
              <PostLink post={post} className="flex items-stretch">
                <span aria-hidden className="h-20 w-1.5 shrink-0 rounded-l bg-lime" />
                <span className="flex min-w-0 flex-1 flex-col rounded-r bg-gray-800 p-5">
                  <span className="truncate text-body-2-b text-real-white">{post.text}</span>
                  <PostMeta post={post} className="text-fg-tertiary" />
                </span>
              </PostLink>
            </li>
          ))}
        </ul>
      </div>
    </SlideFrame>
  )
}

function ActionPlan({ data }: SlideProps) {
  const { actionPlan } = data
  return (
    <SlideFrame>
      <div className="flex flex-col items-start gap-5">
        <div className="flex flex-col gap-5">
          <Chip>ACTION PLAN</Chip>
          <h3 className="truncate font-gmarket text-[28px] leading-normal font-bold tracking-[1px] text-white">
            <RichText value={actionPlan.title} emClassName="not-italic text-lime" />
          </h3>
        </div>
        <p className="text-body-2 text-fg-disabled">🎯 {actionPlan.target}</p>
        <ol className="w-full">
          {actionPlan.steps.map((step, index) => (
            <li key={step.title} className="flex gap-4 border-b border-gray-700 p-5">
              <span className="font-gmarket text-[24px] leading-normal font-bold tracking-[-0.5px] text-lime">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-head-3 text-real-white">{step.title}</span>
                <span className="text-body-3 text-fg-tertiary">{step.description}</span>
              </span>
            </li>
          ))}
        </ol>
        {actionPlan.estimate && (
          <p className="rounded-[4.912px] bg-white/20 px-2 py-0.5 text-body-2-b text-white">
            ⏱️ {actionPlan.estimate}
          </p>
        )}
      </div>
    </SlideFrame>
  )
}

export const devAiTheme: CardNewsTheme = { Cover, WhyNow, PeopleSay, ActionPlan }
