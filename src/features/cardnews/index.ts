// 다른 기능(홈·보관함)과 라우트가 쓰는 카드뉴스 공개 인터페이스
export type { CardNews } from './model'
export type { IdeaCard, TodayIdeas } from './api'
export { ideaKeys, savedIdeasQueryOptions, todayIdeasQueryOptions } from './queries'
export { useToggleSaveIdea } from './mutations'
export { CardNewsThumbnail } from './components/CardNewsThumbnail'
export { CardNewsSlide, cardNewsSlides } from './components/CardNewsSlide'

// Storybook·테스트에서 다른 기능이 예시 카드뉴스를 쓸 때
export {
  devAiCardNews,
  entertainmentCardNews,
  foodCardNews,
  sportsCardNews,
} from './fixtures/cardNews'
