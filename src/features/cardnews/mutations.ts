import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { saveIdea, unsaveIdea, unsaveIdeas, type IdeaCard, type TodayIdeas } from './api'
import { ideaKeys } from './queries'

interface ToggleSaveInput {
  id: string
  saved: boolean
}

const scope = { id: 'bookmarks' }

async function changeBookmarks(
  client: QueryClient,
  ids: string[],
  saved: boolean,
  request: (known: IdeaCard[]) => Promise<string | undefined | void>,
) {
  // 같은 scope의 요청이 실행될 때만 낙관적 변경을 적용해 다른 요청의 롤백과 겹치지 않게 한다.
  await client.cancelQueries({ queryKey: ideaKeys.all })
  const previousToday = client.getQueryData<TodayIdeas>(ideaKeys.today())
  const previousSaved = client.getQueryData<IdeaCard[]>(ideaKeys.saved())
  const previousDetails = ids.map((id) => client.getQueryData<IdeaCard>(ideaKeys.detail(id)))
  const known = [
    ...(previousToday?.ideas ?? []),
    ...previousDetails.filter((idea) => idea !== undefined),
    ...(previousSaved ?? []),
  ]
  const selected = new Set(ids)

  const update = (bookmarkId?: string) => {
    const flag = (idea: IdeaCard): IdeaCard => ({
      ...idea,
      saved,
      bookmarkId: saved ? (bookmarkId ?? idea.bookmarkId) : undefined,
    })

    client.setQueryData<TodayIdeas>(
      ideaKeys.today(),
      (today) =>
        today && {
          ...today,
          ideas: today.ideas.map((idea) => (selected.has(idea.id) ? flag(idea) : idea)),
        },
    )
    for (const id of ids) {
      client.setQueryData<IdeaCard>(ideaKeys.detail(id), (idea) => idea && flag(idea))
    }
    client.setQueryData<IdeaCard[]>(ideaKeys.saved(), (list) => {
      if (!list) return
      if (!saved) return list.filter((idea) => !selected.has(idea.id))
      const existing = list.find((idea) => selected.has(idea.id))
      if (existing) return list.map((idea) => (selected.has(idea.id) ? flag(idea) : idea))
      const card = known.find((idea) => selected.has(idea.id))
      return card ? [flag(card), ...list] : list
    })
  }

  update()
  try {
    const bookmarkId = await request(known)
    // 요청 중 다른 화면이 연 조회에서 받은 이전 저장 여부도 함께 맞춘다.
    await client.cancelQueries({ queryKey: ideaKeys.all })
    update(bookmarkId ?? undefined)
  } catch (error) {
    if (previousToday) client.setQueryData(ideaKeys.today(), previousToday)
    if (previousSaved) client.setQueryData(ideaKeys.saved(), previousSaved)
    for (const detail of previousDetails) {
      if (detail) client.setQueryData(ideaKeys.detail(detail.id), detail)
    }
    throw error
  }
}

export function useToggleSaveIdea() {
  const client = useQueryClient()
  return useMutation({
    scope,
    mutationFn: ({ id, saved }: ToggleSaveInput) =>
      changeBookmarks(client, [id], saved, (known) =>
        saved ? saveIdea(id) : unsaveIdea(id, known),
      ),
    onSuccess: () => client.invalidateQueries({ queryKey: ideaKeys.saved() }),
  })
}

export function useDeleteSavedIdeas() {
  const client = useQueryClient()
  return useMutation({
    scope,
    mutationFn: (ids: string[]) =>
      changeBookmarks(client, ids, false, (known) => unsaveIdeas(ids, known)),
    onSuccess: () => client.invalidateQueries({ queryKey: ideaKeys.saved() }),
  })
}
