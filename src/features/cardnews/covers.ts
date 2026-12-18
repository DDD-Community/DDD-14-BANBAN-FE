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

/**
 * 서버가 주는 구글 드라이브 '보기' 링크(…/file/d/<id>/view)는 웹페이지라 <img>에 못 쓴다.
 * 파일 ID만 꺼내 드라이브 썸네일 주소(가로 1080px JPEG)로 바꾼다. 형식이 다르면 undefined.
 * 공식 이미지 주소가 아니라 막힐 수 있어서, 화면에서는 분야별 내장 사진을 대신 보여 줄 수 있게 함께 넘긴다.
 */
export function driveImageUrl(url: string | null | undefined) {
  const id = url?.match(
    /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([\w-]{10,})/,
  )?.[1]
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w1080` : undefined
}

/** 서버 사진(있으면)과 분야별 내장 사진을 카드 모델 값으로 */
export function coverFor(interest: InterestCategory | undefined, imageUrl?: string | null) {
  const fallback = coverImageFor(interest)
  return { coverImage: driveImageUrl(imageUrl) ?? fallback, coverFallback: fallback }
}
