import { useMutation, useQueryClient } from '@tanstack/react-query'
import { unsaveIdeas, type IdeaCard } from './api'
import { ideaKeys } from './queries'

/** 보관함에서 여러 개를 한 번에 뺀다. 목록에서 바로 빼고, 실패하면 되돌린다 */
export function useDeleteSavedIdeas() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (ids: string[]) => {
      // 북마크 ID가 담긴 목록으로 지워야 해서, 화면에서 빼기 전 목록을 요청에 넘긴다
      const previous = client.getQueryData<IdeaCard[]>(ideaKeys.saved())
      await client.cancelQueries({ queryKey: ideaKeys.saved() })
      client.setQueryData<IdeaCard[]>(ideaKeys.saved(), (list) =>
        list?.filter(({ id }) => !ids.includes(id)),
      )
      try {
        await unsaveIdeas(ids, previous)
      } catch (error) {
        client.setQueryData(ideaKeys.saved(), previous)
        throw error
      }
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ideaKeys.saved() }),
  })
}
