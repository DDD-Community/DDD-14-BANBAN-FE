import type { CSSProperties } from 'react'
import { cn } from '@/shared/lib/cn'
import type { Category } from '@/shared/lib/category'
import confettiBlue from '../assets/confetti-blue.svg'
import confettiGreen from '../assets/confetti-green.svg'
import confettiPurple from '../assets/confetti-purple.svg'
import confettiRed from '../assets/confetti-red.svg'
import devAi from '../assets/insight-dev-ai.webp'
import entertainment from '../assets/insight-entertainment.webp'
import food from '../assets/insight-food.webp'
import sparkle1 from '../assets/insight-sparkle-1.webp'
import sparkle2 from '../assets/insight-sparkle-2.webp'
import sports from '../assets/insight-sports.webp'

/** 회전된 장식 하나. 바깥 상자(left·top·w·h)는 피그마 위치, 안쪽은 회전 전 크기. */
interface Piece {
  src: string
  box: [left: number, top: number, width: number, height: number]
  size: [width: number, height: number]
  rotate: number
}

const confetti: Piece[] = [
  { src: confettiPurple, box: [312, 86, 13.372, 10.817], size: [8.692, 11.927], rotate: -101.05 },
  { src: confettiRed, box: [203, 166, 13.302, 10.705], size: [8.692, 11.927], rotate: 79.58 },
  { src: confettiBlue, box: [233, 33, 15.129, 15.421], size: [10.534, 11.538], rotate: -33.15 },
  {
    src: confettiGreen,
    box: [135.56, 121.87, 14.21, 14.747],
    size: [8.692, 11.927],
    rotate: 141.75,
  },
]

/** 카테고리별 일러스트와 첫 번째 반짝이 위치(피그마 inset %). 두 번째 반짝이는 모두 같은 자리다. */
const themes: Record<Category, { bg: string; illustration: Piece; sparkleInset: string }> = {
  'dev-ai': {
    bg: 'bg-theme-dev-ai',
    illustration: { src: devAi, box: [182, 54, 165, 165], size: [165, 165], rotate: 0 },
    sparkleInset: '65.9% 32.86% 26.01% 63.46%',
  },
  sports: {
    bg: 'bg-theme-sports',
    illustration: {
      src: sports,
      box: [182, 59.36, 159.639, 159.639],
      size: [159.639, 159.639],
      rotate: 0,
    },
    sparkleInset: '45.66% 39.8% 46.24% 56.52%',
  },
  food: {
    bg: 'bg-theme-food',
    illustration: {
      src: food,
      box: [170, 33, 161.943, 161.943],
      size: [126.64, 126.64],
      rotate: 19.72,
    },
    sparkleInset: '61.85% 42.49% 30.06% 53.82%',
  },
  entertainment: {
    bg: 'bg-theme-entertainment',
    illustration: {
      src: entertainment,
      box: [174.57, 55.71, 156.682, 156.682],
      size: [140.824, 140.824],
      rotate: -6.88,
    },
    sparkleInset: '60.12% 42.49% 31.79% 53.82%',
  },
}

interface InsightCardProps {
  category: Category
  title: string
  description: string
  className?: string
}

/**
 * 피그마 Theme Insight Card — '왜 지금 뜰까' 결론 카드(기본 높이 173, 피그마 너비 353).
 * 화면 폭에 맞춰 늘고 줄며, 장식(일러스트·색종이·반짝이)은 피그마 좌표 그대로 오른쪽 아래에 붙여 둔다.
 * 실제 문구는 시안보다 길어서(디자인 QA 12/17) 제목은 2줄까지, 설명은 일러스트를 피해 219px 폭으로 모두 보여 주고
 * 넘치면 카드가 아래로 늘어난다. 장식은 화면 낭독에서 숨긴다.
 */
export function InsightCard({ category, title, description, className }: InsightCardProps) {
  const theme = themes[category]

  return (
    <section
      className={cn(
        'relative flex min-h-[173px] w-full flex-col gap-4 overflow-hidden rounded-lg px-5 pt-6 pb-6',
        theme.bg,
        className,
      )}
    >
      <div aria-hidden className="absolute right-0 bottom-0 h-[173px] w-[353px]">
        {confetti.slice(0, 2).map((piece) => (
          <PieceImage key={piece.src} piece={piece} />
        ))}
        <PieceImage piece={theme.illustration} />
        <Sparkle src={sparkle1} inset={theme.sparkleInset} crop="89.84% 5.06% 3.59% 86.26%" />
        <Sparkle
          src={sparkle2}
          inset="19.65% 9.63% 69.94% 85.27%"
          crop="88.87% 1.58% 5.39% 91.31%"
        />
        {confetti.slice(2).map((piece) => (
          <PieceImage key={piece.src} piece={piece} />
        ))}
      </div>
      <h3 className="relative line-clamp-2 text-head-2-b text-white">{title}</h3>
      <p className="relative w-[219px] text-body-2 whitespace-pre-line text-white">{description}</p>
    </section>
  )
}

function PieceImage({ piece }: { piece: Piece }) {
  const [left, top, width, height] = piece.box
  const [innerWidth, innerHeight] = piece.size
  return (
    <span
      className="absolute flex items-center justify-center"
      style={{ left, top, width, height }}
    >
      <img
        src={piece.src}
        alt=""
        width={innerWidth}
        height={innerHeight}
        className="max-w-none shrink-0 object-cover"
        style={{ width: innerWidth, height: innerHeight, rotate: `${piece.rotate}deg` }}
      />
    </span>
  )
}

/** 피그마 'Object' 반짝이 — 바깥 상자는 inset %, 이미지는 상자 안에서 다시 잘린다(crop = 높이 왼쪽 위 너비). */
function Sparkle({ src, inset, crop }: { src: string; inset: string; crop: string }) {
  const [height, left, top, width] = crop.split(' ')
  const style: CSSProperties = { inset }
  return (
    <span className="absolute overflow-hidden" style={style}>
      <img src={src} alt="" className="absolute max-w-none" style={{ height, left, top, width }} />
    </span>
  )
}
