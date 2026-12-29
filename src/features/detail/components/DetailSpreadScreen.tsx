import { useState } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { ideaQueryOptions, saveToastMessage, useToggleSaveIdea } from '@/features/cardnews'
import { Toast } from '@/shared/ui/toast/Toast'
import type { ViewMode } from '@/shared/ui/view-toggle/ViewToggle'
import { fromIdeaCard } from '../lib/fromIdeaCard'
import { SHARE_ENABLED, shareIdea } from '../lib/share'
import { DetailComments } from './DetailComments'
import { DetailSpreadView } from './DetailSpreadView'

interface DetailSpreadScreenProps {
  ideaId: string
  focusComment?: string
  onBack: () => void
  onOpenArchive: () => void
  onViewModeChange: (mode: ViewMode) => void
}

/** 상세 펼쳐보기 화면. 넘겨보기와 같은 아이디어 데이터·저장 상태를 쓴다 */
export function DetailSpreadScreen({
  ideaId,
  focusComment,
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

  const detail = fromIdeaCard(idea)

  const share = () => {
    shareIdea({ title: detail.title, description: detail.ideaName })
      .then((result) => {
        if (result === 'copied') setToast('공유할 문구와 링크를 복사했어요')
      })
      .catch(() => setToast('공유하지 못했어요. 다시 시도해 주세요'))
  }

  return (
    <>
      <DetailSpreadView
        idea={detail}
        commentJump={Boolean(focusComment)}
        comments={<DetailComments ideaId={ideaId} focusComment={focusComment} />}
        saved={idea.saved}
        onToggleSave={() => save(!idea.saved)}
        onOpenArchive={onOpenArchive}
        onShare={SHARE_ENABLED ? share : undefined}
        onBack={onBack}
        onViewModeChange={onViewModeChange}
        onMorePosts={() => {}}
      />
      <Toast message={toast} onClose={() => setToast(null)} />
    </>
  )
}
