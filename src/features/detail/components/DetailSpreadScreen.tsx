import { useState } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { ideaQueryOptions, saveToastMessage, useToggleSaveIdea } from '@/features/cardnews'
import { Toast } from '@/shared/ui/toast/Toast'
import type { ViewMode } from '@/shared/ui/view-toggle/ViewToggle'
import { fromIdeaCard } from '../lib/fromIdeaCard'
import { DetailSpreadView } from './DetailSpreadView'

interface DetailSpreadScreenProps {
  ideaId: string
  onBack: () => void
  onOpenArchive: () => void
  onViewModeChange: (mode: ViewMode) => void
}

/** 상세 펼쳐보기 화면. 넘겨보기와 같은 아이디어 데이터·저장 상태를 쓴다 */
export function DetailSpreadScreen({
  ideaId,
  onBack,
  onOpenArchive,
  onViewModeChange,
}: DetailSpreadScreenProps) {
  const { data: idea } = useSuspenseQuery(ideaQueryOptions(ideaId))
  const toggleSave = useToggleSaveIdea()
  const [toast, setToast] = useState<string | null>(null)

  const save = (saved: boolean) => {
    toggleSave.mutate(
      { id: idea.id, saved },
      {
        onSuccess: () => setToast(saveToastMessage(saved)),
        onError: () => setToast(saveToastMessage(saved, true)),
      },
    )
  }

  return (
    <>
      <DetailSpreadView
        idea={fromIdeaCard(idea)}
        saved={idea.saved}
        onToggleSave={() => save(!idea.saved)}
        onOpenArchive={onOpenArchive}
        // TODO(공유): 공유 방식(링크·이미지)이 정해지면 연결
        onShare={() => {}}
        onBack={onBack}
        onViewModeChange={onViewModeChange}
        onMorePosts={() => {}}
      />
      <Toast message={toast} onClose={() => setToast(null)} />
    </>
  )
}
