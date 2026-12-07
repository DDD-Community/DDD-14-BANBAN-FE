import type { ComponentType } from 'react'
import type { CardNews } from '../model'

export interface CoverProps {
  data: CardNews
  /** thumbnail: 홈 목록 카드(저장·자세히 보기 포함) / slide: 상세 첫 장 */
  mode: 'thumbnail' | 'slide'
  saved?: boolean
  onToggleSave?: () => void
  href?: string
}

export interface SlideProps {
  data: CardNews
}

/** 카테고리 하나의 카드뉴스 템플릿 — 표지 + 상세 3장 */
export interface CardNewsTheme {
  /** 320×400 기준으로 그린다 */
  Cover: ComponentType<CoverProps>
  /** 393×491.25 기준으로 그린다 */
  WhyNow: ComponentType<SlideProps>
  PeopleSay: ComponentType<SlideProps>
  ActionPlan: ComponentType<SlideProps>
}
