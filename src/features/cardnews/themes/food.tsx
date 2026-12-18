import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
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
 * 음식·라이프 카드뉴스 — 민트 그라데이션 + 보라 강조, 제목은 Paperlogy, 가운데 정렬.
 * 피그마 '음식 썸네일', '음식 상세2~4'.
 */

const mint = 'bg-[#abffe9]'
const purpleEm = 'not-italic text-[#6900a6]'
const softShadow = 'drop-shadow-[0_2px_0.5px_rgb(0_0_0/0.25)]'

function Cover({ data, mode, saved = false, onToggleSave, href }: CoverProps) {
  return (
    <div className="absolute inset-0 bg-linear-to-b from-[#7eeed1] to-[#f7f7f7]">
      {data.coverImage && (
        <>
          <CoverImage
            src={data.coverImage}
            fallback={data.coverFallback}
            className="absolute inset-0 size-full object-cover"
          />
          {/* 피그마 확정 썸네일: 사진 아래쪽이 민트로 옅어지게 */}
          <div className="absolute inset-0 bg-linear-to-b from-transparent from-30% via-[#abffe9]/70 via-60% to-[#e9fff8]" />
        </>
      )}
      <div className="absolute bottom-0 left-0 flex w-full flex-col gap-5 p-[30px]">
        <div className="flex flex-col items-start gap-2">
          <KeywordChip>{data.keyword}</KeywordChip>
          <div className="flex w-full flex-col gap-1">
            {data.hook && (
              <p className="truncate font-paperlogy text-[14px] leading-normal font-medium text-fg-secondary">
                {data.hook}
              </p>
            )}
            <h3 className="line-clamp-3 font-paperlogy text-[32px] leading-[38px] font-bold tracking-[1px] whitespace-pre-line text-fg-primary">
              <RichText value={data.title} emClassName={purpleEm} />
            </h3>
          </div>
          <p
            className={cn(
              'max-w-full truncate px-1 font-paperlogy text-[14px] leading-5 font-medium tracking-[-0.25px] text-fg-primary',
              mint,
            )}
          >
            💡 <span className={mode === 'slide' ? 'font-bold' : undefined}>{data.ideaName}</span>
          </p>
        </div>
        {mode === 'thumbnail' && href && (
          <DetailLink href={href} title={data.ideaName} className="text-fg-primary" />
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
    <span className="self-start rounded-[4.912px] border-[1.228px] border-gray-500 bg-gray-50 px-2 py-0.5 text-chips text-fg-primary">
      {children}
    </span>
  )
}

function SlideFrame({ className, children }: { className: string; children: ReactNode }) {
  return <div className={cn('flex size-full flex-col p-[36.844px]', className)}>{children}</div>
}

function WhyNow({ data }: SlideProps) {
  const { whyNow } = data
  return (
    <SlideFrame className="bg-gray-100">
      <div className="flex flex-1 flex-col justify-between">
        <div className="flex flex-col gap-5">
          <Chip>왜 지금 뜰까?</Chip>
          <div className="flex flex-col gap-5">
            <div className="flex flex-col items-center gap-4">
              <div className="flex w-full flex-col items-center gap-2.5">
                <p className="text-body-2 text-fg-primary">{whyNow.metricLabel}</p>
                <p className="w-full text-center font-paperlogy text-[64px] leading-normal font-extrabold tracking-[1px] text-[#6900a6]">
                  {whyNow.value}
                </p>
              </div>
              <p className="text-caption text-fg-tertiary">{whyNow.source}</p>
            </div>
            <p className="flex h-[74px] items-center justify-center rounded border-[1.228px] border-gray-300 bg-real-white px-3 text-center text-[16px] leading-6 font-bold tracking-[-0.005em] whitespace-pre-line text-fg-secondary">
              <span>
                <RichText value={whyNow.description} emClassName={purpleEm} />
              </span>
            </p>
          </div>
        </div>
        {whyNow.conclusion && (
          <p
            className={cn(
              'flex h-[74px] items-center justify-center rounded px-3 font-paperlogy text-[20px] leading-6 font-bold tracking-[-0.005em] text-fg-primary',
              mint,
              softShadow,
            )}
          >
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
    <SlideFrame className="bg-gray-100">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-5">
          <Chip>사람들 반응</Chip>
          <h3 className="w-full truncate text-center font-paperlogy text-[28px] leading-normal font-bold tracking-[-0.005em] text-fg-primary">
            <RichText value={reactions.headline} emClassName={purpleEm} />
          </h3>
        </div>
        <ul className="flex flex-col gap-5">
          {reactions.posts.map((post) => (
            <li key={post.url} className={softShadow}>
              <PostLink post={post} className="flex items-stretch">
                <span aria-hidden className={cn('h-20 w-1.5 shrink-0 rounded-l', mint)} />
                <span className="flex min-w-0 flex-1 flex-col rounded-r bg-real-white p-5">
                  <span className="truncate text-body-2-b text-fg-primary">{post.text}</span>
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
    <SlideFrame className="bg-linear-to-b from-real-white to-[#7eeed1]">
      <div className="flex flex-col items-start gap-5">
        <div className="flex w-full flex-col gap-5">
          <Chip>이렇게 만들어보세요</Chip>
          <h3 className="w-full truncate text-center font-paperlogy text-[28px] leading-normal font-bold tracking-[-0.005em] text-fg-primary">
            <RichText value={actionPlan.title} emClassName={purpleEm} />
          </h3>
          <p className="text-center text-body-2 text-fg-secondary">🎯 {actionPlan.target}</p>
        </div>
        <ol className="w-full">
          {actionPlan.steps.map((step, index) => (
            <li key={step.title} className="flex gap-4 border-b border-gray-400 p-5">
              <span className="font-gmarket text-[24px] leading-normal font-bold tracking-[-0.5px] text-fg-primary">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="flex flex-col gap-1">
                <span className="font-paperlogy text-[16px] leading-5 font-semibold tracking-[-0.01em] text-fg-primary">
                  {step.title}
                </span>
                <span className="text-body-3 text-fg-tertiary">{step.description}</span>
              </span>
            </li>
          ))}
        </ol>
        {actionPlan.estimate && (
          <p
            className={cn(
              'rounded-[4.912px] bg-real-white px-2 py-0.5 text-body-2-b text-fg-primary',
              softShadow,
            )}
          >
            ⏱️ {actionPlan.estimate}
          </p>
        )}
      </div>
    </SlideFrame>
  )
}

export const foodTheme: CardNewsTheme = { Cover, WhyNow, PeopleSay, ActionPlan }
