import { useMutation, useQueryClient } from '@tanstack/react-query'
import { unsaveIdeas, type IdeaCard } from './api'
import { ideaKeys } from './queries'

// 삭제 요청에 북마크 ID가 필요하므로 성공할 때까지 원본 목록을 캐시에 유지한다.
export function useDeleteSavedIdeas() {
  const client = useQueryClient()
  const queryKey = ideaKeys.saved()
  return useMutation({
    networkMode: 'always',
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
