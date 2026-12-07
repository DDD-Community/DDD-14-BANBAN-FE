import * as ToggleGroup from '@radix-ui/react-toggle-group'
import { cva } from 'class-variance-authority'
import { cn } from '@/shared/lib/cn'
import { Icon } from '../icon/Icon'

export type ViewMode = 'flip' | 'spread'

const options = [
  { value: 'flip', label: '넘겨보기', icon: 'view-flip', activeIcon: 'view-flip-filled' },
  { value: 'spread', label: '펼쳐보기', icon: 'view-spread', activeIcon: 'view-spread-filled' },
] as const

const itemVariants = cva(
  'flex items-center gap-1 rounded-sm text-body-2 outline-none focus-visible:ring-2 focus-visible:ring-current',
  {
    variants: {
      background: {
        plain: 'text-gray-400 data-[state=on]:text-fg-primary',
        // 사진·색 배경 위: 흰 글자 + 그림자, 선택 안 된 쪽은 55% 투명
        image:
          'text-real-white/55 drop-shadow-[0_1px_2px_rgb(0_0_0/0.35)] data-[state=on]:text-real-white',
      },
    },
  },
)

interface ViewToggleProps {
  value: ViewMode
  onValueChange: (value: ViewMode) => void
  /**
   * 토글이 놓이는 배경. 피그마 '배경=기본 / 이미지-그림자'.
   * plain: 흰 배경 위(진한 글자) / image: 사진·색 배경 위(흰 글자 + 그림자, 상세 화면 헤더)
   */
  background?: 'plain' | 'image'
  className?: string
}

/**
 * 피그마 Toggle/보기 — 상세 화면 보기 방식.
 * 넘겨보기 = 카드뉴스처럼 한 장씩, 펼쳐보기 = 전체 페이지 스크롤.
 * 선택된 쪽은 채워진 아이콘 + 진한 글자. 항상 하나는 선택돼 있어야 해서 같은 쪽을 다시 눌러도 풀리지 않는다.
 */
export function ViewToggle({
  value,
  onValueChange,
  background = 'plain',
  className,
}: ViewToggleProps) {
  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      onValueChange={(next) => {
        if (next) onValueChange(next as ViewMode)
      }}
      aria-label="보기 방식"
      className={cn('flex items-center gap-4', className)}
    >
      {options.map((option) => (
        <ToggleGroup.Item
          key={option.value}
          value={option.value}
          className={itemVariants({ background })}
        >
          <Icon name={value === option.value ? option.activeIcon : option.icon} />
          {option.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  )
}
