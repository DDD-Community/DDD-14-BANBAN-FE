import { useState } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { savedIdeasQueryOptions, useDeleteSavedIdeas, type IdeaCard } from '@/features/cardnews'
import { Button } from '@/shared/ui/button/Button'
import { Header, HeaderTextButton } from '@/shared/ui/header/Header'
import { ConfirmModal, NoticeModal } from '@/shared/ui/modal/Modal'
import { ArchiveEmpty } from './ArchiveEmpty'
import { ArchiveGrid } from './ArchiveGrid'

interface ArchiveScreenProps {
  readOnly?: boolean
  getIdeaHref: (idea: IdeaCard) => string
  onBack: () => void
  onGoHome: () => void
}

/**
 * 피그마 보관함 흐름: 목록 → 편집 → 선택 → 'N개 삭제' → 삭제 확인 → '삭제되었습니다.'(3초)
 * 편집은 헤더의 '편집'을 다시 누르거나 뒤로 가기로 끝낸다.
 * 저장한 게 없으면 빈 화면과 홈으로 가는 버튼을 보여 준다.
 */
export function ArchiveScreen({
  getIdeaHref,
  onBack,
  onGoHome,
  readOnly = false,
}: ArchiveScreenProps) {
  const { data: ideas } = useSuspenseQuery(savedIdeasQueryOptions())
  const deleteIdeas = useDeleteSavedIdeas()
  const [editing, setEditing] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  // 확인 창이 사라지는 동안에도 열 때의 개수를 보여 주려고 따로 둔다
  const [deleteCount, setDeleteCount] = useState(0)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const isEmpty = ideas.length === 0

  const toggleEditing = () => {
    setEditing((value) => !value)
    setSelectedIds([])
  }

  const toggleSelect = (id: string) =>
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]))

  const remove = () => {
    if (deleteIdeas.isPending) return
    deleteIdeas.mutate(selectedIds, {
      onSuccess: () => {
        setNotice('삭제되었습니다.')
        setEditing(false)
        setSelectedIds([])
      },
      onError: () => setNotice('아이디어를 삭제하지 못했어요.'),
    })
  }

  return (
    <div className="flex min-h-dvh flex-col bg-real-white pt-[env(safe-area-inset-top)]">
      <Header
        title="보관함"
        align="center"
        // 편집 중에 뒤로 가기를 누르면 화면을 나가지 않고 편집만 끝낸다
        onBack={editing ? toggleEditing : onBack}
        actions={
          !isEmpty &&
          !readOnly && (
            <HeaderTextButton
              aria-pressed={editing}
              onClick={toggleEditing}
              className="text-fg-tertiary"
            >
              편집
            </HeaderTextButton>
          )
        }
      />
      {isEmpty ? (
        <main className="flex flex-1 items-center justify-center pb-20">
          <ArchiveEmpty onGoHome={onGoHome} />
        </main>
      ) : (
        <main className="flex flex-1 flex-col px-5 pt-2 pb-10">
          <p className="text-body-3 text-fg-tertiary">저장한 아이디어 {ideas.length}개</p>
          <ArchiveGrid
            ideas={ideas}
            getHref={getIdeaHref}
            editing={editing}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
            className="mt-6"
          />
        </main>
      )}
      {deleteIdeas.isError && (
        <p role="alert" className="px-5 py-3 text-body-2 text-fg-secondary">
          아이디어를 삭제하지 못했어요. 다시 시도해 주세요.
        </p>
      )}
      {editing && (
        <div className="sticky bottom-0 bg-real-white px-5 pt-3 pb-[max(env(safe-area-inset-bottom),24px)]">
          <Button
            variant="outline"
            disabled={selectedIds.length === 0 || deleteIdeas.isPending}
            onClick={() => {
              setDeleteCount(selectedIds.length)
              setConfirmOpen(true)
            }}
          >
            {selectedIds.length}개 삭제
          </Button>
        </div>
      )}
      <ConfirmModal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`아이디어 ${deleteCount}개를 삭제할까요?`}
        description="삭제하면 복구할 수 없어요."
        onConfirm={remove}
      />
      <NoticeModal
        open={notice !== null}
        onOpenChange={(open) => {
          if (!open) setNotice(null)
        }}
        title={notice ?? ''}
      />
    </div>
  )
}

/** loader가 보관함을 받는 동안 보여 줄 자리 */
export function ArchiveScreenSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="불러오는 중"
      className="flex min-h-dvh flex-col bg-real-white px-5 pt-[calc(env(safe-area-inset-top)+52px)]"
    >
      <div className="h-4 w-24 rounded bg-gray-100" />
      <div className="mt-6 grid grid-cols-2 gap-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="aspect-[4/5] rounded bg-gray-100" />
        ))}
      </div>
    </div>
  )
}
