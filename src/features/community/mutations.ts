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
import { insertComment, mapComments, type CommentsData } from './lib/comments'
import type { Comment, Reactions, ReactionType, ReportReason } from './model'
import { communityKeys } from './queries'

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
    client.setQueryData<CommentsData>(queryKey, (data) =>
      mapComments(data, (comment) =>
        comment.id === commentId && comment.liked !== on
          ? { ...comment, liked: on, likeCount: comment.likeCount + (on ? 1 : -1) }
          : comment,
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
      client.setQueryData<CommentsData>(communityKeys.comments(ideaId), (data) =>
        insertComment(data, comment, parentId),
      ),
  })
}

export function useDeleteComment(ideaId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: Comment) => deleteComment(id),
    onSuccess: (_result, { id }) =>
      client.setQueryData<CommentsData>(communityKeys.comments(ideaId), (data) =>
        mapComments(data, (comment) => (comment.id === id ? undefined : comment)),
      ),
  })
}

export function useDeleteMyComments() {
  const client = useQueryClient()
  const queryKey = communityKeys.mine()
  return useMutation({
    mutationFn: deleteMyComments,
    onMutate: () => client.cancelQueries({ queryKey }),
    onSuccess: (remaining, ids) => {
      const previous = client.getQueryData<typeof remaining>(queryKey) ?? []
      const removed = new Set(ids)
      const affected = previous.filter(({ id }) => removed.has(id)).map(({ ideaId }) => ideaId)
      for (const ideaId of new Set(affected)) {
        client.removeQueries({ queryKey: communityKeys.comments(ideaId), type: 'inactive' })
      }
      client.setQueryData(queryKey, remaining)
    },
  })
}

export function useReportComment() {
  return useMutation({
    mutationFn: ({ comment, reason }: { comment: Comment; reason: ReportReason }) =>
      reportComment(comment.id, reason),
  })
}

/** 차단하면 그 사람의 댓글과 답글을 바로 숨긴다. 풀 수 없다 */
export function useBlockUser(ideaId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ author }: Comment) => blockUser(author.id),
    onSuccess: (_result, { author }) => {
      client.setQueryData<CommentsData>(communityKeys.comments(ideaId), (data) =>
        mapComments(data, (comment) => (comment.author.id === author.id ? undefined : comment)),
      )
      // 다른 아이디어에 남긴 댓글은 다음에 열 때 새로 받는다
      return client.invalidateQueries({ queryKey: communityKeys.all, refetchType: 'none' })
    },
  })
}
