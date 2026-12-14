import { useSuspenseQuery } from '@tanstack/react-query'
import type { ViewMode } from '@/shared/ui/view-toggle/ViewToggle'
import { useToggleSaveIdea } from '../mutations'
import { ideaQueryOptions } from '../queries'
import { CardNewsViewer } from './CardNewsViewer'

interface CardNewsScreenProps {
  ideaId: string
  onClose: () => void
  onOpenArchive: () => void
  onViewModeChange: (mode: ViewMode) => void
}

/** 카드뉴스 넘겨보기 화면. 데이터는 라우트 loader가 미리 받아 둔다 */
export function CardNewsScreen({
  ideaId,
  onClose,
  onOpenArchive,
  onViewModeChange,
}: CardNewsScreenProps) {
  const { data: idea } = useSuspenseQuery(ideaQueryOptions(ideaId))
  const toggleSave = useToggleSaveIdea()

  return (
    <CardNewsViewer
      idea={idea}
      onClose={onClose}
      onOpenArchive={onOpenArchive}
      onViewModeChange={onViewModeChange}
      onToggleSave={(saved) => toggleSave.mutateAsync({ id: idea.id, saved })}
    />
  )
}

/** loader가 카드뉴스를 받는 동안 보여 줄 자리. 진행 막대와 장 크기를 미리 잡아 둔다 */
export function CardNewsScreenSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="불러오는 중"
      className="flex min-h-dvh flex-col bg-real-white pt-[calc(env(safe-area-inset-top)+52px)]"
    >
      <div className="mx-5 h-[9px] rounded bg-gray-100" />
      <div className="mt-6 aspect-[393/491.25] w-full bg-gray-100" />
    </div>
  )
}
