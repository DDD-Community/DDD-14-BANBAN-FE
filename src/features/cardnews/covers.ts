import type { InterestCategory } from '@/shared/lib/category'
import beautyFashion from './assets/cover-beauty-fashion.webp'
import devAi from './assets/cover-dev-ai.webp'
import entertainment from './assets/cover-entertainment.webp'
import food from './assets/cover-food.webp'
import game from './assets/cover-game.webp'
import sports from './assets/cover-sports.webp'

/**
 * 관심 분야별 카드뉴스 표지 사진(디자이너 전달, 12/14).
 * 서버가 카드마다 이미지를 주지 않아서 분야마다 같은 사진을 쓴다. 원본은 1080×1350 webp로 줄였다. AI·개발 사진은 디자인 QA(12/18)에서 바꿨다(683×1024).
 */
const covers: Record<InterestCategory, string> = {
  DEV_AI: devAi,
  GAME: game,
  SHOPPING_FASHION: beautyFashion,
  SPORTS: sports,
  ENTERTAINMENT: entertainment,
  FOOD: food,
}

export function coverImageFor(interest: InterestCategory | undefined) {
  return interest ? covers[interest] : undefined
}
