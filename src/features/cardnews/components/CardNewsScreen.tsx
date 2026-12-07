import { useSuspenseQuery } from '@tanstack/react-query'
import { useToggleSaveIdea } from '../mutations'
import { ideaQueryOptions } from '../queries'
import { CardNewsViewer } from './CardNewsViewer'

interface CardNewsScreenProps {
  ideaId: string
  onClose: () => void
  onOpenArchive: () => void
}

/** 카드뉴스 넘겨보기 화면. 데이터는 라우트 loader가 미리 받아 둔다 */
export function CardNewsScreen({ ideaId, onClose, onOpenArchive }: CardNewsScreenProps) {
  const { data: idea } = useSuspenseQuery(ideaQueryOptions(ideaId))
  const toggleSave = useToggleSaveIdea()

  return (
    <CardNewsViewer
      idea={idea}
      onClose={onClose}
      onOpenArchive={onOpenArchive}
      onToggleSave={(saved) => toggleSave.mutate({ id: idea.id, saved })}
    />
  )
}
