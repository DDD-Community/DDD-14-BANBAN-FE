import type { IdeaSummary } from '@/features/idea'

/** 같은 날 아이디어 묶음. 휠에서는 날짜 칸 하나 뒤에 그날 아이디어가 이어진다 */
export interface WheelDay {
  date: string
  /** 날짜 칸이 놓이는 줄 */
  row: number
  ideas: { idea: IdeaSummary; index: number; row: number }[]
}

export function toWheelDays(ideas: IdeaSummary[]): WheelDay[] {
  const days: WheelDay[] = []
  let row = 0
  ideas.forEach((idea, index) => {
    let day = days.at(-1)
    if (day?.date !== idea.date) {
      day = { date: idea.date, row: row++, ideas: [] }
      days.push(day)
    }
    day.ideas.push({ idea, index, row: row++ })
  })
  return days
}

/** 고른 칸에서 -3~3칸 떨어진 곳의 각도(도). 확정 디자인의 점 위치에서 쟀다 */
const ANGLES = [-56.2, -35.8, -17.9, 0, 19.1, 36.6, 56.5] as const
const EDGE = 3

/** 고른 칸에서 offset칸 떨어진 곳의 각도. 끄는 중에는 칸 사이 값도 들어온다 */
export function angleAt(offset: number) {
  const position = Math.min(Math.max(offset, -EDGE), EDGE) + EDGE
  const from = Math.floor(position)
  const start = ANGLES[from] ?? 0
  const end = ANGLES[from + 1] ?? start
  return start + (end - start) * (position - from)
}

/** 두 칸까지 보이고, 세 칸째로 가면서 사라진다 */
export function opacityAt(offset: number) {
  return Math.min(Math.max(EDGE - Math.abs(offset), 0), 1)
}

/** 놓았을 때 밀리는 거리를 정하는 시간(ms). 빠르게 튕기면 여러 칸을 넘어간다 */
const GLIDE_MS = 160
/** 이만큼(칸) 끌었거나 이보다 빠르게(칸/ms) 튕기면 적어도 한 칸은 넘긴다 */
const MIN_DRAG = 0.25
const MIN_SPEED = 0.003

/** position에 가장 가까운 아이디어 번호. 날짜 칸은 건너뛴다 */
export function nearestIdea(ideaRows: number[], position: number) {
  let nearest = 0
  ideaRows.forEach((row, index) => {
    if (Math.abs(row - position) < Math.abs((ideaRows[nearest] ?? 0) - position)) nearest = index
  })
  return nearest
}

/**
 * 끌다가 놓았을 때 고를 아이디어 번호.
 * start는 끌기 시작한 위치, position은 놓은 위치(칸), speed는 놓을 때의 속도(칸/ms)
 */
export function settleIdea(ideaRows: number[], start: number, position: number, speed: number) {
  const from = nearestIdea(ideaRows, start)
  const target = nearestIdea(ideaRows, position + speed * GLIDE_MS)
  if (target !== from) return target
  const moved = position - start
  const direction =
    Math.abs(speed) > MIN_SPEED
      ? Math.sign(speed)
      : Math.abs(moved) > MIN_DRAG
        ? Math.sign(moved)
        : 0
  return Math.min(Math.max(from + direction, 0), ideaRows.length - 1)
}

/** 고른 이름이 한 줄에 들어가는지 보려고 어림한 글자 폭(em). Pretendard SemiBold, 자간 -2.5% 기준 */
export function widthInEm(text: string) {
  return [...text].reduce(
    (width, char) => width + (char === ' ' ? 0.22 : char.charCodeAt(0) < 0x1100 ? 0.65 : 0.84),
    0,
  )
}
