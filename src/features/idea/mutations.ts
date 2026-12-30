import { useMutation, useQueryClient } from '@tanstack/react-query'
import { saveIdea, unsaveIdea, type SavedIdea } from './api'
import { ideaKeys } from './queries'

/** 저장·해제. 누르자마자 화면을 바꾸고, 실패하면 되돌린다 */
export function useToggleSaveIdea(id: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (saved: boolean) => (saved ? saveIdea(id) : unsaveIdea(id)),
    onMutate: async (saved) => {
      await client.cancelQueries({ queryKey: ideaKeys.savedIds() })
      const previous = client.getQueryData<SavedIdea[]>(ideaKeys.savedIds())
      const others = (previous ?? []).filter(({ ideaId }) => ideaId !== id)
      client.setQueryData<SavedIdea[]>(
        ideaKeys.savedIds(),
        saved ? [{ ideaId: id }, ...others] : others,
      )
      return { previous }
    },
    onError: (_error, _saved, context) => {
      client.setQueryData(ideaKeys.savedIds(), context?.previous)
    },
    onSettled: async () => {
      // 보관함 화면이 받아 둔 목록은 지운다. 남겨 두면 보관함을 열 때 예전 목록이 잠깐 보인다
      client.removeQueries({ queryKey: ideaKeys.saved(), exact: true, type: 'inactive' })
      await client.invalidateQueries({ queryKey: ideaKeys.saved() })
    },
  })
}

/** 저장·해제 결과를 알리는 토스트 문구. 둘 다 띄운다(디자이너 확인) */
export function saveToastMessage(saved: boolean, failed = false) {
  if (failed) return saved ? '보관함에 저장하지 못했어요' : '보관함에서 삭제하지 못했어요'
  return saved ? '보관함에 저장했어요' : '보관함에서 삭제했어요'
}
