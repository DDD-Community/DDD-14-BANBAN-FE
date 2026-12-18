import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import paper from '../assets/sports-paper.webp'
import tape from '../assets/sports-tape.webp'
import titleBg from '../assets/sports-title-bg.webp'
import { CoverBookmark, DetailLink, KeywordChip, PostLink, PostMeta } from '../components/parts'
import { RichText } from '../components/RichText'
import type { CardNewsTheme, CoverProps, SlideProps } from './types'

/**
 * 스포츠·게임 카드뉴스 — 줄 노트 배경 + 갈색·빨강, 제목은 Ownglyph BERRY(손글씨).
 * 피그마 '스포츠, 게임 썸네일', '스포츠, 게임 상세2~4'.
 */

const brown = 'text-[#583b1b]'
const brownBg = 'bg-[#583b1b]'
const redEm = 'not-italic text-[#cc292f]'
const paperStyle: CSSProperties = { backgroundImage: `url(${paper})` }

/** 값 끝의 %는 피그마에서 다른 손글씨(정지우)로 쓴다. */
function Metric({ value }: { value: string }) {
  if (!value.endsWith('%')) return value
  return (
    <>
      {value.slice(0, -1)}
      <span className="font-jiwoo">%</span>
    </>
  )
}

function Cover({ data, mode, saved = false, onToggleSave, href }: CoverProps) {
  return (
    <div className="absolute inset-0" style={paperStyle}>
      {data.coverImage && (
        // 피그마 확정 썸네일: 사진 위쪽 절반이 줄 노트 배경으로 옅어진다
        <img
          src={data.coverImage}
          alt=""
          className="absolute inset-x-0 top-0 h-[260px] w-full object-cover [mask-image:linear-gradient(to_bottom,black_60%,transparent)]"
        />
      )}
      <div className="absolute bottom-0 left-0 flex w-full flex-col gap-3 px-[30px] pt-2.5 pb-[30px]">
        <div className="flex flex-col items-start gap-2">
          <KeywordChip>{data.keyword}</KeywordChip>
          <div
            className="flex w-full flex-col gap-1 bg-cover"
            style={{ backgroundImage: `url(${titleBg})` }}
          >
            {data.hook && <p className="truncate text-body-3 text-fg-tertiary">{data.hook}</p>}
            <h3
              className={cn(
                'line-clamp-3 font-berry text-[32px] leading-[38px] tracking-[1px] whitespace-pre-line',
                brown,
              )}
            >
              <RichText value={data.title} emClassName={redEm} />
            </h3>
          </div>
          <p className="max-w-full truncate bg-[#cc292f] px-1 font-paperlogy text-[14px] leading-5 font-medium tracking-[-0.25px] text-white">
            💡 {data.ideaName}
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

function SlideFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex size-full flex-col p-[36.844px]" style={paperStyle}>
      <div className="flex flex-1 flex-col justify-between">{children}</div>
    </div>
  )
}

function Label({ children }: { children: string }) {
  return <h3 className={cn('text-head-3', brown)}>{children}</h3>
}

function WhyNow({ data }: SlideProps) {
  const { whyNow } = data
  return (
    <SlideFrame>
      <div className="flex flex-col gap-5">
        <Label>왜 지금 뜰까?</Label>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2.5">
            <p className={cn('text-body-2', brown)}>{whyNow.metricLabel}</p>
            <p className="font-berry text-[56px] leading-normal tracking-[1px] text-[#cc292f]">
              <Metric value={whyNow.value} />
            </p>
          </div>
          <p className="text-caption text-fg-tertiary">{whyNow.source}</p>
        </div>
        <p className="flex h-[74px] items-center rounded border border-dashed border-real-black bg-gray-50 px-3 text-body-1 whitespace-pre-line text-fg-primary">
          <span>
            <RichText value={whyNow.description} emClassName={redEm} />
          </span>
        </p>
      </div>
      {whyNow.conclusion && (
        <p className={cn('rounded p-3 text-head-2-b text-white', brownBg)}>= {whyNow.conclusion}</p>
      )}
    </SlideFrame>
  )
}

/** 게시글 카드 위에 붙은 마스킹테이프 두 장. 피그마 좌표 그대로. */
function Tapes() {
  return (
    <div aria-hidden>
      <span className="absolute top-[-17.84px] left-[271.16px] flex h-[65.094px] w-[72.477px] items-center justify-center">
        <img
          src={tape}
          alt=""
          className="h-[22.752px] w-[75.02px] max-w-none"
          style={{ transform: 'rotate(-140.75deg) scaleY(-1) skewX(0.05deg)' }}
        />
      </span>
      <span className="absolute top-[86.16px] left-[-22.84px] flex h-[65.094px] w-[72.477px] items-center justify-center">
        <img
          src={tape}
          alt=""
          className="h-[22.752px] w-[75.02px] max-w-none"
          style={{ transform: 'rotate(-39.25deg) skewX(-0.05deg)' }}
        />
      </span>
    </div>
  )
}

function PeopleSay({ data }: SlideProps) {
  const { reactions } = data
  return (
    <SlideFrame>
      <div className="flex flex-col gap-5">
        <Label>사람들 반응</Label>
        <p className={cn('truncate text-[24px] leading-7 font-semibold tracking-[1px]', brown)}>
          <RichText value={reactions.headline} emClassName={redEm} />
        </p>
        <div className="relative">
          <ul className="flex flex-col gap-5">
            {reactions.posts.map((post, index) => {
              // 피그마는 가운데 글만 갈색 카드로 강조한다
              const dark = index % 2 === 1
              return (
                <li
                  key={post.url}
                  className={cn(
                    'rounded py-2.5 drop-shadow-[0_2px_2px_rgb(0_0_0/0.25)]',
                    dark ? brownBg : 'bg-real-white',
                  )}
                >
                  <PostLink post={post} className="flex flex-col gap-1 px-5 py-3">
                    <span
                      className={cn(
                        'truncate text-head-3',
                        dark ? 'text-white' : 'text-fg-primary',
                      )}
                    >
                      {post.text}
                    </span>
                    <PostMeta
                      post={post}
                      separator=" · "
                      className={dark ? 'text-fg-disabled' : 'text-fg-tertiary'}
                    />
                  </PostLink>
                </li>
              )
            })}
          </ul>
          <Tapes />
        </div>
      </div>
    </SlideFrame>
  )
}

function ActionPlan({ data }: SlideProps) {
  const { actionPlan } = data
  return (
    <SlideFrame>
      <div className="flex flex-col gap-5">
        <Label>이렇게 만들어보세요</Label>
        <p className={cn('truncate text-[24px] leading-7 font-semibold tracking-[1px]', brown)}>
          <RichText value={actionPlan.title} emClassName={redEm} />
        </p>
        <p className="font-suit text-[12px] leading-normal font-medium text-gray-600">
          🎯 {actionPlan.target}
        </p>
        <ol className="flex flex-col gap-2">
          {actionPlan.steps.map((step, index) => (
            <li
              key={step.title}
              className="flex gap-4 border border-dashed border-gray-700 bg-real-white px-5 py-3"
            >
              <span className="font-berry text-[24px] leading-normal tracking-[-0.5px] text-fg-primary">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-head-3 text-fg-primary">{step.title}</span>
                <span className="text-body-3 text-fg-tertiary">{step.description}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      {actionPlan.estimate && (
        <p
          className={cn(
            'self-start rounded-[4.912px] px-2 py-0.5 text-body-2-b text-white',
            brownBg,
          )}
        >
          ⏱ {actionPlan.estimate}
        </p>
      )}
    </SlideFrame>
  )
}

export const sportsTheme: CardNewsTheme = { Cover, WhyNow, PeopleSay, ActionPlan }
