import { useMutation, useQueryClient } from '@tanstack/react-query'
import { saveIdea, unsaveIdea, unsaveIdeas, type IdeaCard, type TodayIdeas } from './api'
import { ideaKeys } from './queries'

interface ToggleSaveInput {
  id: string
  /** 바꾼 뒤의 상태. true면 저장, false면 저장 해제 */
  saved: boolean
}

/**
 * 북마크 저장·해제.
 * 누르자마자 아이콘이 바뀌도록 홈·카드뉴스 캐시를 먼저 고치고, 요청이 실패하면 되돌린다.
 * 끝나면 아이디어 관련 캐시를 다시 받아서 보관함 목록도 맞춘다.
 */
export function useToggleSaveIdea() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, saved }: ToggleSaveInput) => (saved ? saveIdea(id) : unsaveIdea(id)),
    onMutate: async ({ id, saved }) => {
      await queryClient.cancelQueries({ queryKey: ideaKeys.all })
      const previousToday = queryClient.getQueryData<TodayIdeas>(ideaKeys.today())
      const previousDetail = queryClient.getQueryData<IdeaCard>(ideaKeys.detail(id))

      queryClient.setQueryData<TodayIdeas>(
        ideaKeys.today(),
        (today) =>
          today && {
            ...today,
            ideas: today.ideas.map((idea) => (idea.id === id ? { ...idea, saved } : idea)),
          },
      )
      queryClient.setQueryData<IdeaCard>(ideaKeys.detail(id), (idea) => idea && { ...idea, saved })
      return { previousToday, previousDetail }
    },
    onError: (_error, { id }, context) => {
      if (context?.previousToday) queryClient.setQueryData(ideaKeys.today(), context.previousToday)
      if (context?.previousDetail) {
        queryClient.setQueryData(ideaKeys.detail(id), context.previousDetail)
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ideaKeys.all }),
  })
}

/**
 * 보관함에서 선택한 아이디어 삭제(저장 해제).
 * 목록에서 먼저 빼서 바로 사라지게 하고, 실패하면 목록을 되돌린다.
 */
export function useDeleteSavedIdeas() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (ids: string[]) => unsaveIdeas(ids),
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey: ideaKeys.all })
      const previous = queryClient.getQueryData<IdeaCard[]>(ideaKeys.saved())
      queryClient.setQueryData<IdeaCard[]>(ideaKeys.saved(), (list) =>
        list?.filter((idea) => !ids.includes(idea.id)),
      )
      return { previous }
    },
    onError: (_error, _ids, context) => {
      if (context?.previous) queryClient.setQueryData(ideaKeys.saved(), context.previous)
    },
    // 홈 카드·카드뉴스의 북마크도 풀려야 하므로 아이디어 캐시 전체를 다시 받는다
    onSettled: () => queryClient.invalidateQueries({ queryKey: ideaKeys.all }),
  })
}
