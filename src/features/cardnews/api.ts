import type { Category } from '@/shared/lib/category'
import { devAiCardNews, foodCardNews, sportsCardNews } from './fixtures/cardNews'
import type { CardNews } from './model'

/** 저장 여부가 붙은 카드뉴스. 홈 카드·보관함 썸네일이 북마크 상태를 그릴 때 쓴다. */
export interface IdeaCard extends CardNews {
  saved: boolean
}

/** 홈 '오늘의 뜰각'에 필요한 값 */
export interface TodayIdeas {
  /** 오늘 날짜(YYYY-MM-DD, 한국 시간) */
  date: string
  /** 온보딩에서 고른 관심 분야 */
  interest: Category
  /** 다음 아이디어가 공개되는 시각(ISO 8601). 홈 카운트다운이 여기까지 센다 */
  nextIdeaAt: string
  /** 하루 3개 */
  ideas: IdeaCard[]
}

/*
 * TODO(API 연결): 백엔드 명세가 나오면 아래 임시 구현을 실제 요청으로 바꾼다.
 * 지금은 화면 흐름(홈 → 카드뉴스 → 저장 → 보관함)을 먼저 맞추려고 예시 데이터와
 * 메모리 저장소로 응답을 흉내 낸다. 새로고침하면 저장 목록이 비워진다.
 */
const todayCards = [devAiCardNews, foodCardNews, sportsCardNews]
const savedIds: string[] = []
const LATENCY_MS = 300

function wait() {
  return new Promise((resolve) => setTimeout(resolve, LATENCY_MS))
}

function withSaved(card: CardNews): IdeaCard {
  return { ...card, saved: savedIds.includes(card.id) }
}

/** 다음 날 0시(한국 시간). 아이디어가 매일 0시에 바뀐다고 가정한 임시 값이다 */
function nextMidnightInSeoul(now: Date) {
  const seoul = new Date(now.getTime() + 9 * 60 * 60 * 1000)
  seoul.setUTCHours(24, 0, 0, 0)
  return new Date(seoul.getTime() - 9 * 60 * 60 * 1000)
}

function todayInSeoul(now: Date) {
  return new Date(now.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

export async function fetchTodayIdeas(): Promise<TodayIdeas> {
  await wait()
  const now = new Date()
  return {
    date: todayInSeoul(now),
    interest: 'dev-ai',
    nextIdeaAt: nextMidnightInSeoul(now).toISOString(),
    ideas: todayCards.map(withSaved),
  }
}

/** 보관함 목록. 최근에 저장한 것부터 */
export async function fetchSavedIdeas(): Promise<IdeaCard[]> {
  await wait()
  return [...savedIds]
    .reverse()
    .map((id) => todayCards.find((card) => card.id === id))
    .filter((card) => card !== undefined)
    .map(withSaved)
}

/** 아이디어 하나(카드뉴스 넘겨보기). 없는 id면 IdeaNotFoundError */
export async function fetchIdea(id: string): Promise<IdeaCard> {
  await wait()
  const card = todayCards.find((item) => item.id === id)
  if (!card) throw new IdeaNotFoundError(id)
  return withSaved(card)
}

export class IdeaNotFoundError extends Error {
  constructor(id: string) {
    super(`아이디어를 찾을 수 없어요: ${id}`)
    this.name = 'IdeaNotFoundError'
  }
}

export async function saveIdea(id: string): Promise<void> {
  await wait()
  if (!savedIds.includes(id)) savedIds.push(id)
}

export async function unsaveIdea(id: string): Promise<void> {
  await wait()
  const index = savedIds.indexOf(id)
  if (index !== -1) savedIds.splice(index, 1)
}

/** 보관함에서 여러 개를 한 번에 뺀다(편집 → 선택 삭제) */
export async function unsaveIdeas(ids: string[]): Promise<void> {
  await wait()
  for (const id of ids) {
    const index = savedIds.indexOf(id)
    if (index !== -1) savedIds.splice(index, 1)
  }
}
