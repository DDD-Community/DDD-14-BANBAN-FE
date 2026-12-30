import { useMutation, useQueryClient } from '@tanstack/react-query'
import { unsaveIdeas, type IdeaCard } from './api'
import { ideaKeys } from './queries'

// 삭제가 확정되기 전에는 마지막 카드와 선택 상태를 유지한다.
export function useDeleteSavedIdeas() {
  const client = useQueryClient()
  const queryKey = ideaKeys.saved()
  return useMutation({
    mutationFn: (ids: string[]) => unsaveIdeas(ids, client.getQueryData<IdeaCard[]>(queryKey)),
    onMutate: () => client.cancelQueries({ queryKey }),
    onSuccess: (_, ids) => {
      client.setQueryData<IdeaCard[]>(queryKey, (list) =>
        list?.filter(({ id }) => !ids.includes(id)),
      )
      void client.invalidateQueries({ queryKey })
    },
  })
}
