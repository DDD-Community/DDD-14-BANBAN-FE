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
 * 연예·쇼핑·패션 카드뉴스 — 흑백 잡지풍, 제목은 나눔명조, 강조는 밑줄, 포인트는 노랑.
 * 피그마 '연예, 쇼핑패션 썸네일', '연예 쇼핑 패션2~4'.
 */

const yellow = 'bg-[#fffe03]'
const underline = 'not-italic underline decoration-from-font underline-offset-auto'

function Cover({ data, mode, saved = false, onToggleSave, href }: CoverProps) {
  return (
    <div className="absolute inset-0 bg-real-black">
      {data.coverImage && (
        // 피그마 확정 썸네일: 위는 검정, 아래로 갈수록 사진이 드러난다
        <CoverImage
          src={data.coverImage}
          fallback={data.coverFallback}
          className="absolute inset-x-0 bottom-0 h-[70%] w-full object-cover [mask-image:linear-gradient(to_bottom,transparent,black_45%)]"
        />
      )}
      <div className="absolute top-[30px] left-0 flex w-full flex-col items-start gap-5 p-[30px]">
        <div className="flex w-full flex-col gap-1 text-white">
          {data.hook && <p className="truncate text-body-3">{data.hook}</p>}
          <h3 className="line-clamp-3 font-myeongjo text-[28px] leading-normal font-extrabold tracking-[1px] whitespace-pre-line">
            <RichText value={data.title} emClassName={underline} />
          </h3>
        </div>
        <p
          className={`max-w-full truncate border border-gray-900 px-1 text-body-2 text-fg-primary ${yellow}`}
        >
          💡 {data.ideaName}
        </p>
        <KeywordChip className="absolute top-0 left-[30px]">{data.keyword}</KeywordChip>
      </div>
      {mode === 'thumbnail' && href && (
        <DetailLink
          href={href}
          title={data.ideaName}
          className="absolute top-[343px] right-[31px] text-white"
        />
      )}
      {mode === 'thumbnail' && onToggleSave && (
        <CoverBookmark saved={saved} onToggle={onToggleSave} />
      )}
    </div>
  )
}

/** 상세 장 공통 틀 — 위쪽 검정 띠(91px)에 장 제목, 그 아래 내용. */
function SlideFrame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="relative size-full bg-white">
      <div className="absolute top-0 left-0 h-[91px] w-full bg-real-black">
        <h3 className="absolute top-[37px] left-10 font-myeongjo text-[20px] leading-6 font-bold tracking-[-0.005em] text-white">
          {label}
        </h3>
      </div>
      <div className="absolute top-[127px] left-[37px] flex h-[328px] w-[319px] flex-col justify-between">
        {children}
      </div>
    </div>
  )
}

function WhyNow({ data }: SlideProps) {
  const { whyNow } = data
  return (
    <SlideFrame label="왜 지금 뜰까">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2.5">
            <p className="text-body-2 text-fg-secondary">{whyNow.metricLabel}</p>
            <p className="font-myeongjo text-[56px] leading-normal font-extrabold tracking-[1px] text-fg-primary">
              {whyNow.value}
            </p>
          </div>
          <p className="text-caption text-fg-tertiary">{whyNow.source}</p>
        </div>
        <p className="text-[16px] leading-6 font-semibold tracking-[-0.01em] whitespace-pre-line text-fg-primary">
          <RichText value={whyNow.description} emClassName={underline} />
        </p>
      </div>
      {whyNow.conclusion && (
        <p className={`rounded p-3 text-head-2-b text-fg-primary ${yellow}`}>
          = {whyNow.conclusion}
        </p>
      )}
    </SlideFrame>
  )
}

function PeopleSay({ data }: SlideProps) {
  const { reactions } = data
  return (
    <SlideFrame label="사람들 반응">
      <p className="max-w-full self-start truncate font-myeongjo text-[28px] leading-normal font-bold tracking-[1px] text-fg-primary">
        <RichText value={reactions.headline} emClassName={underline} />
      </p>
      <ul className="w-full">
        {reactions.posts.map((post) => (
          <li key={post.url} className="border-b border-gray-300">
            <PostLink post={post} className="flex gap-3 p-5">
              <span
                aria-hidden
                className="font-myeongjo text-[36px] leading-normal font-bold tracking-[-0.5px] text-fg-primary"
              >
                “
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-body-2-b text-fg-primary">{post.text}</span>
                <PostMeta post={post} separator=" · " className="text-fg-tertiary" />
              </span>
            </PostLink>
          </li>
        ))}
      </ul>
    </SlideFrame>
  )
}

function ActionPlan({ data }: SlideProps) {
  const { actionPlan } = data
  return (
    <SlideFrame label="이렇게 만들어보세요">
      <p className="truncate font-myeongjo text-[28px] leading-normal font-bold tracking-[1px] text-fg-primary">
        <RichText value={actionPlan.title} emClassName={underline} />
      </p>
      <p className="font-suit text-[12px] leading-normal font-medium text-gray-600">
        🎯 {actionPlan.target}
      </p>
      <ol className="flex w-full flex-col gap-2">
        {actionPlan.steps.map((step, index) => (
          <li
            key={step.title}
            className="flex gap-4 border border-gray-800 bg-real-white px-5 py-3"
          >
            <span className="font-gmarket text-[24px] leading-normal font-bold tracking-[-0.5px] text-fg-primary">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="flex flex-col gap-1">
              <span className="text-head-3 text-fg-primary">{step.title}</span>
              <span className="text-body-3 text-fg-tertiary">{step.description}</span>
            </span>
          </li>
        ))}
      </ol>
      {actionPlan.estimate && (
        <p
          className={`self-start rounded-[4.912px] px-2 py-0.5 text-body-2-b text-fg-primary ${yellow}`}
        >
          ⏱ {actionPlan.estimate}
        </p>
      )}
    </SlideFrame>
  )
}

export const entertainmentTheme: CardNewsTheme = { Cover, WhyNow, PeopleSay, ActionPlan }
