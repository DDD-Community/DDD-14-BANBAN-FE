import { useState } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { savedIdeasQueryOptions, useDeleteSavedIdeas, type IdeaCard } from '@/features/cardnews'
import {
  isIdeaDiscussionMock,
  mockCommentIdea,
  useMockIdeaComments,
} from '@/shared/mocks/idea-comments'
import { Button } from '@/shared/ui/button/Button'
import { Header, HeaderTextButton } from '@/shared/ui/header/Header'
import { ConfirmModal, NoticeModal } from '@/shared/ui/modal/Modal'
import { ArchiveEmpty } from './ArchiveEmpty'
import { ArchiveList } from './ArchiveList'

interface ArchiveScreenProps {
  readOnly?: boolean
  tab: 'ideas' | 'comments'
  onTabChange: (tab: 'ideas' | 'comments') => void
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
  tab,
  onTabChange,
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

  const comments = tab === 'comments'
  const preview = isIdeaDiscussionMock()
  const { threads, remove: removeMockComments } = useMockIdeaComments()
  const myComments = threads.filter((thread) => thread.mine)
  const entries = comments
    ? myComments.map((comment) => ({
        id: comment.id,
        title: mockCommentIdea.title,
        keyword: mockCommentIdea.keyword,
        description: comment.text,
        href: `/ideas/${mockCommentIdea.id}?view=spread&comment=${comment.id}`,
        commentTarget: { ideaId: mockCommentIdea.id, commentId: comment.id },
      }))
    : ideas.map((idea) => ({
        id: idea.id,
        title: idea.ideaName,
        keyword: idea.keyword,
        description: idea.hook,
        href: getIdeaHref(idea),
      }))
  const label = comments ? '내가 쓴 댓글' : '저장한 아이디어'
  const isEmpty = entries.length === 0

  const toggleEditing = () => {
    setEditing((value) => !value)
    setSelectedIds([])
  }

  const toggleSelect = (id: string) =>
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]))

  const remove = () => {
    if (deleteIdeas.isPending) return
    const done = () => {
      setNotice('삭제되었습니다.')
      setEditing(false)
      setSelectedIds([])
    }
    if (comments) {
      removeMockComments(selectedIds)
      done()
      return
    }
    deleteIdeas.mutate(selectedIds, {
      onSuccess: done,
      onError: () => setNotice('아이디어를 삭제하지 못했어요.'),
    })
  }

  return (
    <div className="flex min-h-dvh flex-col bg-line-default pt-[env(safe-area-inset-top)]">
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
              {editing ? '취소' : '편집'}
            </HeaderTextButton>
          )
        }
      />
      <div
        role="group"
        aria-label="보관함 목록"
        className="grid grid-cols-2 border-b border-gray-200"
      >
        {(['ideas', 'comments'] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={tab === value}
            disabled={deleteIdeas.isPending}
            onClick={() => {
              if (tab === value) return
              onTabChange(value)
              setEditing(false)
              setSelectedIds([])
            }}
            className="min-h-12 border-b-2 border-transparent px-2 text-body-2 text-fg-tertiary aria-pressed:border-fg-primary aria-pressed:font-bold aria-pressed:text-fg-primary"
          >
            {value === 'ideas'
              ? `저장한 아이디어 ${ideas.length}`
              : preview
                ? `내가 쓴 댓글 ${myComments.length}`
                : '내가 쓴 댓글'}
          </button>
        ))}
      </div>
      {isEmpty ? (
        <main className="flex flex-1 items-center justify-center px-5 pb-20">
          {comments ? (
            <p className="text-center text-body-1 text-fg-secondary">
              {preview ? '아직 내가 쓴 댓글이 없어요' : '댓글 보관함을 준비 중이에요'}
            </p>
          ) : (
            <ArchiveEmpty onGoHome={onGoHome} />
          )}
        </main>
      ) : (
        <main className="flex-1 px-5 pt-4 pb-10">
          <ArchiveList
            entries={entries}
            label={label}
            editing={editing}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
          />
        </main>
      )}
      {!comments && deleteIdeas.isError && (
        <p role="alert" className="px-5 py-3 text-body-2 text-fg-secondary">
          아이디어를 삭제하지 못했어요. 다시 시도해 주세요.
        </p>
      )}
      {editing && (
        <div className="sticky bottom-0 bg-line-default px-5 pt-3 pb-[max(env(safe-area-inset-bottom),24px)]">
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
        title={`${comments ? '댓글' : '아이디어'} ${deleteCount}개를 삭제할까요?`}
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
      className="flex min-h-dvh flex-col bg-line-default px-5 pt-[calc(env(safe-area-inset-top)+52px)]"
    >
      <div className="h-4 w-24 rounded bg-gray-100" />
      <div className="mt-6 grid gap-3">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-28 rounded-xl bg-real-white" />
        ))}
      </div>
    </div>
  )
}
