import {
  useEffectEvent,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from 'react'
import type { IdeaSummary } from '@/features/idea'
import { cn } from '@/shared/lib/cn'
import { formatMonthDay } from '@/shared/lib/date'
import { useVerticalDrag } from '@/shared/lib/useVerticalDrag'
import { useGlide } from '../lib/useGlide'
import {
  angleAt,
  nearestIdea,
  opacityAt,
  settleIdea,
  toWheelDays,
  widthInEm,
  type WheelDay,
} from '../lib/wheel'

/** 휠 궤도의 반지름(px). 중심은 화면 왼쪽 밖에 있다 */
const RADIUS = 285.3
/** 손가락이 이만큼 움직이면 한 칸 넘어간다(px) */
const STEP = 90
/** 고른 칸 위아래로 이만큼은 눌러도 넘어가지 않는다(px) */
const CENTER_ZONE = 50
/** spinIn일 때 이만큼(칸) 아래에서 돌아와 멈춘다 */
const SPIN_IN = 1.5
/** 처음·마지막을 지나서 끌면 이만큼만 따라온다 */
const EDGE_RESIST = 0.3

type Look = 'selected' | 'near' | 'far'
const lookOf = (distance: number): Look =>
  distance === 0 ? 'selected' : distance === 1 ? 'near' : 'far'

/** 휠 중심. 이 점을 기준으로 칸을 돌려 놓는다 */
const PIVOT = 'absolute top-[48%] left-[-186.5px]'
const EASE = 'duration-400 ease-out motion-reduce:transition-none'

interface IdeaWheelProps {
  ideas: IdeaSummary[]
  /** 처음 고른 아이디어 번호(0부터) */
  initialIndex?: number
  /** 처음 열 때 살짝 돌아와 멈춘다. 돌려서 고르는 휠이라는 걸 보여 준다 */
  spinIn?: boolean
  /** 고른 아이디어가 바뀔 때마다 부른다. 끄는 중에도 가운데에 온 것이 바뀌면 부른다 */
  onIndexChange: (index: number) => void
  /** 손을 떼거나 눌러서 고르기가 끝나면 부른다 */
  onSettle?: (index: number) => void
  className?: string
}

/**
 * 홈의 아이디어 휠. 위아래로 끌거나, 보이는 아이디어를 누르거나, 위아래 빈 곳을 눌러 고른다.
 * 날짜 칸은 보이기만 하고 고를 수 없다. 마지막에서 멈춘다(반복 없음).
 */
export function IdeaWheel({
  ideas,
  initialIndex = 0,
  spinIn = false,
  onIndexChange,
  onSettle,
  className,
}: IdeaWheelProps) {
  const id = useId()
  const days = useMemo(() => toWheelDays(ideas), [ideas])
  const ideaRows = useMemo(() => days.flatMap((day) => day.ideas.map(({ row }) => row)), [days])
  const rowOf = (index: number) => ideaRows[index] ?? 0
  const [index, setIndex] = useState(initialIndex)
  const { position, current, jump, glide } = useGlide(rowOf(initialIndex) - (spinIn ? SPIN_IN : 0))
  const arrive = useEffectEvent(() => {
    if (spinIn) glide(rowOf(initialIndex), 600)
  })
  useLayoutEffect(() => arrive(), [])
  const dragStart = useRef<number>(undefined)

  const change = (next: number) => {
    if (next === index) return
    setIndex(next)
    onIndexChange(next)
  }

  const select = (next: number) => {
    const target = Math.min(Math.max(next, 0), ideas.length - 1)
    change(target)
    glide(rowOf(target))
    onSettle?.(target)
  }

  const drag = useVerticalDrag({
    onDrag: (dy) => {
      dragStart.current ??= current()
      const first = rowOf(0)
      const last = rowOf(ideas.length - 1)
      const moved = dragStart.current - dy / STEP
      const within = Math.min(Math.max(moved, first), last)
      const next = within + (moved - within) * EDGE_RESIST
      jump(next)
      change(nearestIdea(ideaRows, next))
    },
    onDragEnd: (_dy, velocity) => {
      const start = dragStart.current ?? current()
      dragStart.current = undefined
      select(settleIdea(ideaRows, start, current(), -velocity / STEP))
    },
  })

  // 아이디어가 아닌 빈 곳을 누르면 위는 이전, 아래는 다음
  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return
    const { top, height } = event.currentTarget.getBoundingClientRect()
    const fromCenter = event.clientY - (top + height * 0.48)
    if (Math.abs(fromCenter) > CENTER_ZONE) select(index + Math.sign(fromCenter))
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    const next = {
      ArrowUp: index - 1,
      ArrowDown: index + 1,
      Home: 0,
      End: ideas.length - 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    select(next)
  }

  const place = (row: number) => {
    const angle = angleAt(row - position)
    return {
      transform: `rotate(${angle}deg) translateX(${RADIUS}px) rotate(${-angle}deg)`,
      opacity: opacityAt(row - position),
    }
  }

  return (
    <div
      role="listbox"
      aria-label="아이디어"
      tabIndex={0}
      aria-activedescendant={`${id}-${index}`}
      onKeyDown={handleKeyDown}
      onClick={handleClick}
      {...drag}
      className={cn(
        '@container relative touch-none overflow-hidden outline-none select-none [-webkit-touch-callout:none]',
        // 피그마 Fade — 설명 카드 가까이에서 옅어진다. 휠 높이가 400px보다 낮은 화면은 위쪽도 그만큼 옅게 해 제목과 겹치지 않게 한다
        '[mask-image:linear-gradient(transparent,#000_max(16px,calc(400px-100%)),#000_calc(100%-50px),transparent_calc(100%+15px))]',
        className,
      )}
    >
      <div
        aria-hidden
        className={cn(
          PIVOT,
          'pointer-events-none size-[571.5px] -translate-1/2 rounded-full border-[0.9px] border-gray-300',
        )}
      />
      {days.map((day) => (
        <div key={day.date} role="group" aria-label={formatMonthDay(day.date)}>
          <DateRow day={day} near={Math.abs(day.row - rowOf(index)) <= 1} style={place(day.row)} />
          {day.ideas.map(({ idea, index: ideaIndex, row }) => (
            <IdeaRow
              key={idea.id}
              id={`${id}-${ideaIndex}`}
              idea={idea}
              look={lookOf(Math.abs(row - rowOf(index)))}
              style={place(row)}
              onSelect={() => select(ideaIndex)}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

interface Placed {
  style: { transform: string; opacity: number }
}

function DateRow({ day, near, style }: Placed & { day: WheelDay; near: boolean }) {
  return (
    <div aria-hidden className={cn(PIVOT, 'pointer-events-none')} style={style}>
      <div className={cn('transition-opacity', EASE, !near && 'opacity-45')}>
        <span className="absolute size-3 -translate-1/2 rounded-full border-[1.5px] border-gray-900 bg-white" />
        <span
          className={cn(
            'absolute left-10 -translate-y-1/2 whitespace-nowrap transition-[font-size,color]',
            EASE,
            near ? 'text-head-2-b text-gray-700' : 'text-body-2-b text-fg-tertiary',
          )}
        >
          {formatMonthDay(day.date)}
        </span>
      </div>
    </div>
  )
}

const dotLook: Record<Look, string> = {
  selected: 'size-[21.6px] bg-lime',
  near: 'size-[13.5px] bg-gray-400',
  far: 'size-[9px] bg-gray-300',
}
const tagLook: Record<Look, string> = {
  selected: 'bg-black px-2 text-body-2 text-lime',
  near: 'bg-black/0 text-body-3 text-fg-tertiary',
  far: 'bg-black/0 text-caption text-gray-400',
}
const nameLook: Record<Look, string> = {
  selected: 'text-title-1 text-fg-primary',
  near: 'text-head-2-s text-fg-secondary',
  far: 'text-body-2-sb text-gray-400',
}
/** 태그와 이름 묶음의 가운데가 점에서 떨어진 거리 */
const textLook: Record<Look, string> = {
  selected: 'top-[-1px]',
  near: 'top-[-3.5px]',
  far: 'top-[-2.5px]',
}

interface IdeaRowProps extends Placed {
  id: string
  idea: IdeaSummary
  look: Look
  onSelect: () => void
}

/** 피그마 Wheel Item(Selected·Near·Far) */
function IdeaRow({ id, idea, look, style, onSelect }: IdeaRowProps) {
  return (
    <div className={cn(PIVOT, style.opacity === 0 && 'pointer-events-none')} style={style}>
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute size-[39.6px] -translate-1/2 rounded-full bg-lime/35 transition-opacity',
          EASE,
          look !== 'selected' && 'opacity-0',
        )}
      />
      <span
        aria-hidden
        data-selected-dot={look === 'selected' || undefined}
        className={cn(
          'pointer-events-none absolute -translate-1/2 rounded-full transition-[width,height,background-color]',
          EASE,
          dotLook[look],
        )}
      />
      <button
        type="button"
        role="option"
        id={id}
        aria-selected={look === 'selected'}
        tabIndex={-1}
        onClick={onSelect}
        className={cn(
          'absolute left-[41px] flex -translate-y-1/2 flex-col items-start gap-1 whitespace-nowrap transition-[top]',
          EASE,
          textLook[look],
        )}
      >
        <span
          className={cn(
            'rounded-lg py-1 transition-[font-size,color,background-color,padding]',
            EASE,
            tagLook[look],
          )}
        >
          #{idea.keyword}
        </span>
        <span
          className={cn('transition-[font-size,color]', EASE, nameLook[look])}
          // 긴 이름은 한 줄에 들어갈 만큼 글자를 줄인다. 160px은 글자가 시작하는 자리와 오른쪽 여백
          style={
            look === 'selected'
              ? {
                  fontSize: `min(28px, calc((100cqw - 160px) / ${widthInEm(idea.name).toFixed(2)}))`,
                }
              : undefined
          }
        >
          {idea.name}
        </span>
      </button>
    </div>
  )
}
