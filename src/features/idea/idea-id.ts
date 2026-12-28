import type { SaveBookmarkRequest } from '@/shared/api/ideas-contract'

/** 주소에 쓰는 아이디어 ID. 서버가 아이디어를 찾는 값(categoryId·date·rank)을 이어 붙인다 */
export function ideaIdOf({ categoryId, date, rank }: SaveBookmarkRequest) {
  return `${categoryId}-${date}-${rank}`
}

/** 주소로 들어온 ID를 요청 값으로 되돌린다. 모양이 틀리면 undefined */
export function parseIdeaId(id: string): SaveBookmarkRequest | undefined {
  const match = /^([1-9]\d*)-(\d{4}-\d{2}-\d{2})-([1-9]\d*)$/.exec(id)
  const date = match?.[2]
  if (!date) return
  const categoryId = Number(match[1])
  const rank = Number(match[3])
  const day = new Date(`${date}T00:00:00Z`)
  if (
    categoryId > 2_147_483_647 ||
    rank > 2_147_483_647 ||
    Number.isNaN(day.getTime()) ||
    day.toISOString().slice(0, 10) !== date
  )
    return
  return { categoryId, date, rank }
}
