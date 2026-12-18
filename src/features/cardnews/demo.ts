import type { IdeaCard, TodayIdeas } from './api'
import { devAiCardNews, foodCardNews, sportsCardNews } from './fixtures/cardNews'
const todayCards = [devAiCardNews, foodCardNews, sportsCardNews]
const savedIds: string[] = []
const LATENCY_MS = 300

function wait() {
  return new Promise((resolve) => setTimeout(resolve, LATENCY_MS))
}

function withSaved(card: typeof devAiCardNews): IdeaCard {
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
    interest: 'DEV_AI',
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

class IdeaNotFoundError extends Error {
  constructor(id: string) {
    super(`아이디어를 찾을 수 없어요: ${id}`)
    this.name = 'IdeaNotFoundError'
  }
}

export async function saveIdea(id: string): Promise<void> {
  await wait()
  if (!savedIds.includes(id)) savedIds.push(id)
}

/** 보관함에서 여러 개를 한 번에 뺀다(편집 → 선택 삭제) */
export async function unsaveIdeas(ids: string[]): Promise<void> {
  await wait()
  for (const id of ids) {
    const index = savedIds.indexOf(id)
    if (index !== -1) savedIds.splice(index, 1)
  }
}
