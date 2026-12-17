import { cn } from '@/shared/lib/cn'
import type { CardNews } from '../model'
import { cardNewsThemes } from '../themes'
import { COVER } from './parts'

const sizes = {
  /** 피그마 원본 썸네일 320×400 */
  default: 1,
  /** 피그마 0.8 썸네일 256×320 */
  small: 0.8,
  /** 홈 카드 덱 지금 카드 261×326(디자인 QA 12/17) */
  deck: 261 / 320,
  /** 보관함 2열 167.5×209.4 */
  archive: 167.5 / 320,
} as const

interface CardNewsThumbnailProps {
  data: CardNews
  href: string
  saved?: boolean
  /** 넘기지 않으면 저장 버튼을 그리지 않는다(보관함) */
  onToggleSave?: () => void
  size?: keyof typeof sizes
  className?: string
}

/**
 * 홈 목록의 카드뉴스 썸네일. 카테고리마다 다른 템플릿으로 그린다.
 * 피그마가 320×400을 기준으로 0.8배를 함께 쓰므로, 기준 크기로 그린 뒤 통째로 축소한다.
 * 카드 어디를 눌러도 상세로 가고, 저장 버튼만 따로 동작한다.
 */
export function CardNewsThumbnail({
  data,
  href,
  saved = false,
  onToggleSave,
  size = 'default',
  className,
}: CardNewsThumbnailProps) {
  const { Cover } = cardNewsThemes[data.category]
  const scale = sizes[size]

  return (
    <article
      aria-label={data.ideaName}
      className={cn('relative shrink-0 overflow-hidden', className)}
      style={{
        width: COVER.width * scale,
        height: COVER.height * scale,
        borderRadius: 8 * scale,
      }}
    >
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ width: COVER.width, height: COVER.height, scale }}
      >
        <Cover data={data} mode="thumbnail" saved={saved} onToggleSave={onToggleSave} href={href} />
      </div>
    </article>
  )
}
