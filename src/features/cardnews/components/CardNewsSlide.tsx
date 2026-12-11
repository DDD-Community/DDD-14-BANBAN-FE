import type { CardNews } from '../model'
import { cardNewsThemes } from '../themes'
import { COVER, SLIDE } from './parts'

/** 상세 넘겨보기의 장 순서. 피그마 이름(상세1~4) 순서를 따른다. */
export const cardNewsSlides = ['cover', 'whyNow', 'peopleSay', 'actionPlan'] as const
type CardNewsSlideKind = (typeof cardNewsSlides)[number]

interface CardNewsSlideProps {
  data: CardNews
  kind: CardNewsSlideKind
  /** 화면 너비에 맞출 때 넘긴다. 없으면 피그마 기준 393px */
  width?: number
}

/**
 * 상세 넘겨보기 한 장(393×491.25 기준). 첫 장은 썸네일을 1.228배로 키워 그린다.
 * 다른 너비가 필요하면 width를 넘기면 비율 그대로 확대·축소한다.
 */
export function CardNewsSlide({ data, kind, width = SLIDE.width }: CardNewsSlideProps) {
  const theme = cardNewsThemes[data.category]
  const scale = width / SLIDE.width

  const content =
    kind === 'cover' ? (
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ width: COVER.width, height: COVER.height, scale: SLIDE.width / COVER.width }}
      >
        <theme.Cover data={data} mode="slide" />
      </div>
    ) : kind === 'whyNow' ? (
      <theme.WhyNow data={data} />
    ) : kind === 'peopleSay' ? (
      <theme.PeopleSay data={data} />
    ) : (
      <theme.ActionPlan data={data} />
    )

  return (
    <section
      aria-roledescription="slide"
      aria-label={`${cardNewsSlides.indexOf(kind) + 1} / ${cardNewsSlides.length}`}
      className="relative shrink-0 overflow-hidden"
      style={{ width, height: SLIDE.height * scale }}
    >
      <div
        className={
          kind === 'cover'
            ? 'absolute top-0 left-0 origin-top-left'
            : 'absolute top-0 left-0 origin-top-left overflow-y-auto [scrollbar-width:none]'
        }
        style={{ width: SLIDE.width, height: SLIDE.height, scale }}
      >
        {content}
      </div>
    </section>
  )
}
