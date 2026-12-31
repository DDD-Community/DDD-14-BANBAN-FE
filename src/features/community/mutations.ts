import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  blockUser,
  createComment,
  deleteComment,
  deleteMyComments,
  reportComment,
  setCommentLike,
  setReaction,
} from './api'
import { insertComment, updateComment } from './lib/comments'
import type { Comment, Reactions, ReactionType, ReportReason } from './model'
import { communityKeys, myCommentsQueryOptions } from './queries'

/** 유저로·빌더로 하트. 누르자마자 바꾸고, 실패하면 되돌린다 */
export function useToggleReaction(ideaId: string, type: ReactionType) {
  const client = useQueryClient()
  const queryKey = communityKeys.reactions(ideaId)
  const apply = (on: boolean) =>
    client.setQueryData<Reactions>(queryKey, (reactions) => {
      const current = reactions?.[type]
      if (!current || current.reacted === on) return reactions
      return { ...reactions, [type]: { reacted: on, count: current.count + (on ? 1 : -1) } }
    })

  return useMutation({
    // 빠르게 여러 번 눌러도 누른 순서대로 보낸다
    scope: { id: `reaction-${ideaId}-${type}` },
    mutationFn: (on: boolean) => setReaction(ideaId, type, on),
    onMutate: async (on) => {
      await client.cancelQueries({ queryKey })
      apply(on)
    },
    onError: (_error, on) => apply(!on),
  })
}

/** 댓글 하트 */
export function useToggleCommentLike(ideaId: string, commentId: string) {
  const client = useQueryClient()
  const queryKey = communityKeys.comments(ideaId)
  const apply = (on: boolean) =>
    client.setQueryData<Comment[]>(
      queryKey,
      (comments) =>
        comments &&
        updateComment(comments, commentId, (comment) =>
          comment.liked === on
            ? comment
            : { ...comment, liked: on, likeCount: comment.likeCount + (on ? 1 : -1) },
        ),
    )

  return useMutation({
    scope: { id: `like-${commentId}` },
    mutationFn: (on: boolean) => setCommentLike(commentId, on),
    onMutate: async (on) => {
      await client.cancelQueries({ queryKey })
      apply(on)
    },
    onError: (_error, on) => apply(!on),
  })
}

/** 댓글·답글 쓰기. parentId가 있으면 그 댓글의 답글이다 */
export function useWriteComment(ideaId: string, parentId?: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (content: string) => createComment(ideaId, content, parentId),
    onSuccess: (comment) =>
      client.setQueryData<Comment[]>(
        communityKeys.comments(ideaId),
        (comments) => comments && insertComment(comments, comment, parentId),
      ),
  })
}

/** 답글이 달린 댓글은 지워도 자리가 남는다. 무엇이 남는지는 서버가 정하므로 목록을 다시 받는다 */
export function useDeleteComment(ideaId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: Comment) => deleteComment(id),
    onSuccess: () => client.invalidateQueries({ queryKey: communityKeys.comments(ideaId) }),
  })
}

export function useDeleteMyComments() {
  const client = useQueryClient()
  const { queryKey } = myCommentsQueryOptions()
  return useMutation({
    networkMode: 'always',
    mutationFn: deleteMyComments,
    onMutate: async () => {
      await client.cancelQueries({ queryKey })
      return client.getQueryData(queryKey)
    },
    onSuccess: async (failed, ids, previous) => {
      const removed = new Set(ids)
      for (const id of failed) removed.delete(id)
      if (!removed.size) return
      if (client.getQueryData(queryKey)) {
        await client.cancelQueries({ queryKey })
        client.setQueryData(queryKey, (items) => items?.filter(({ id }) => !removed.has(id)))
      }
      const affected = previous?.filter(({ id }) => removed.has(id)).map(({ ideaId }) => ideaId)
      for (const ideaId of new Set(affected)) {
        const key = communityKeys.comments(ideaId)
        client.removeQueries({ queryKey: key, type: 'inactive' })
        void client.invalidateQueries({ queryKey: key })
      }
    },
  })
}

export function useReportComment() {
  return useMutation({
    mutationFn: ({ comment, reason }: { comment: Comment; reason: ReportReason }) =>
      reportComment(comment.id, reason),
  })
}

/** 차단하면 그 사람의 댓글과 답글이 사라진다. 풀 수 없다. 다른 아이디어의 댓글도 다음에 열 때 새로 받는다 */
export function useBlockUser() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ author }: Comment) => blockUser(author.id),
    onSuccess: () => client.invalidateQueries({ queryKey: communityKeys.all }),
  })
}
