import type { InfiniteData } from '@tanstack/react-query'
import type { Comment, CommentsPage } from '../model'

export type CommentsData = InfiniteData<CommentsPage, string | null>

/** 받아 둔 모든 댓글과 답글을 바꾼다. change가 undefined를 돌려준 것은 목록에서 뺀다 */
export function mapComments(
  data: CommentsData | undefined,
  change: (comment: Comment) => Comment | undefined,
): CommentsData | undefined {
  if (!data) return data
  const apply = (comments: Comment[]) => comments.flatMap((comment) => change(comment) ?? [])
  let removed = 0
  const pages = data.pages.map((page) => {
    const items = apply(page.items).map((item) => ({ ...item, replies: apply(item.replies) }))
    removed += page.items.length - items.length
    return { ...page, items }
  })
  return withTotal({ ...data, pages }, -removed)
}

/** 새 댓글은 맨 위에, 답글은 그 댓글의 답글 맨 아래에 넣는다. 댓글 수에 답글은 세지 않는다 */
export function insertComment(
  data: CommentsData | undefined,
  comment: Comment,
  parentId?: string,
): CommentsData | undefined {
  if (parentId)
    return mapComments(data, (item) =>
      item.id === parentId ? { ...item, replies: [...item.replies, comment] } : item,
    )
  const [first, ...rest] = data?.pages ?? []
  if (!data || !first) return data
  return withTotal({ ...data, pages: [{ ...first, items: [comment, ...first.items] }, ...rest] }, 1)
}

/** 댓글 수는 쪽마다 들어 있어 모두 같은 값으로 맞춘다 */
function withTotal(data: CommentsData, change: number): CommentsData {
  return {
    ...data,
    pages: data.pages.map((page) => ({ ...page, totalCount: page.totalCount + change })),
  }
}
