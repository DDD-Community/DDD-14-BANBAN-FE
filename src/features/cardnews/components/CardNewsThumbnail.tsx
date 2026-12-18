import type { MouseEvent } from 'react'
import { useRouter } from '@tanstack/react-router'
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
  const router = useRouter({ warn: false })

  // '자세히 보기' 링크의 터치 영역이 카드 아래쪽 글 상자에만 걸려 있어서(테마마다 다름)
  // 사진 쪽을 눌러도 상세로 가도록 카드 전체에서 받는다. 링크·저장 버튼은 각자 처리한다.
  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (!router || (event.target as Element).closest('a, button')) return
    void router.navigate({ href, viewTransition: true })
  }

  return (
    // 키보드·화면 낭독은 안쪽 '자세히 보기' 링크로 이동한다
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <article
      aria-label={data.ideaName}
      onClick={handleClick}
      className={cn(
        'relative shrink-0 cursor-pointer overflow-hidden',
        // 누르는 순간 살짝 눌리는 느낌을 줘서 이동이 시작됐다는 걸 알린다
        'transition-transform duration-150 ease-out active:scale-[0.97] motion-reduce:transition-none',
        className,
      )}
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
