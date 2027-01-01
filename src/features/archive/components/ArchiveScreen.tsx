import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { savedIdeasQueryOptions, useDeleteSavedIdeas, type IdeaCard } from '@/features/cardnews'
import { myCommentsQueryOptions, useDeleteMyComments } from '@/features/community'
import { LoadError } from '@/shared/ui/load-error/LoadError'
import { Button } from '@/shared/ui/button/Button'
import { Header, HeaderTextButton } from '@/shared/ui/header/Header'
import { ConfirmModal } from '@/shared/ui/modal/Modal'
import { Toast } from '@/shared/ui/toast/Toast'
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

function visibleItems<T extends { id: string }>(items: T[] = [], pendingIds?: string[]) {
  if (!pendingIds?.length) return items
  const hidden = new Set(pendingIds)
  return items.filter(({ id }) => !hidden.has(id))
}

/**
 * 선택한 항목의 삭제를 확인하고, 성공하면 편집을 끝내고 삭제한 개수를 토스트로 알린다.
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
  // 목록을 기다리는 동안에도 헤더와 탭은 즉시 사용할 수 있게 한다.
  const saved = useQuery(savedIdeasQueryOptions())
  const deleteIdeas = useDeleteSavedIdeas()
  const [editMode, setEditing] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [notice, setNotice] = useState<{ message: string; failed?: boolean } | null>(null)

  const comments = tab === 'comments'
  const mine = useQuery(myCommentsQueryOptions())
  const deleteComments = useDeleteMyComments()
  const deleting = deleteIdeas.isPending || deleteComments.isPending
  // 요청 중에는 표시할 목록만 걸러낸다. 실패하면 최신 캐시와 기존 선택이 그대로 보인다.
  const editing = editMode && !deleting
  const ideas = visibleItems(saved.data, deleteIdeas.isPending ? deleteIdeas.variables : undefined)
  const myComments = visibleItems(
    mine.data,
    deleteComments.isPending ? deleteComments.variables : undefined,
  )
  const entries = comments
    ? myComments.map((comment) => ({
        id: comment.id,
        title: comment.date,
        description: comment.content,
        href: `/ideas/${comment.ideaId}?comment=${encodeURIComponent(comment.id)}`,
        commentTarget: comment,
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
  const selection = `${comments ? '댓글' : '아이디어'} ${selectedIds.length}개`

  const toggleEditing = () => {
    if (deleting) return
    setNotice(null)
    setEditing((value) => !value)
    setSelectedIds([])
  }

  const toggleSelect = (id: string) =>
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]))

  const remove = () => {
    if (deleting || selectedIds.length === 0) return
    const mutation = comments ? deleteComments : deleteIdeas
    mutation.mutate(selectedIds, {
      onSuccess: (failed) => {
        if (failed?.length) {
          setSelectedIds((ids) => ids.filter((id) => failed.includes(id)))
          setNotice({
            message:
              failed.length === selectedIds.length
                ? '댓글을 삭제하지 못했어요'
                : `댓글 ${failed.length}개를 삭제하지 못했어요`,
            failed: true,
          })
          return
        }
        setNotice({ message: `${selection}를 삭제했어요` })
        setEditing(false)
        setSelectedIds([])
      },
      onError: () =>
        setNotice({
          message: comments ? '댓글을 삭제하지 못했어요' : '아이디어를 삭제하지 못했어요',
          failed: true,
        }),
    })
  }

  return (
    <div className="flex min-h-dvh flex-col bg-white pt-[env(safe-area-inset-top)]">
      <Header
        title="보관함"
        align="center"
        // 편집 중에 뒤로 가기를 누르면 화면을 나가지 않고 편집만 끝낸다
        onBack={editing ? toggleEditing : onBack}
        actions={
          !readOnly && (
            <HeaderTextButton
              aria-pressed={editing}
              disabled={isEmpty || deleting}
              onClick={toggleEditing}
              className="text-body-2-r text-fg-tertiary disabled:text-fg-disabled"
            >
              {editing ? '취소' : '편집'}
            </HeaderTextButton>
          )
        }
      />
      <div role="group" aria-label="보관함 목록" className="grid grid-cols-2 pt-1">
        {(['ideas', 'comments'] as const).map((value) => {
          const count =
            value === 'ideas' ? saved.data && ideas.length : mine.data && myComments.length
          return (
            <button
              key={value}
              type="button"
              aria-pressed={tab === value}
              onClick={() => {
                if (tab === value) return
                setNotice(null)
                onTabChange(value)
                setEditing(false)
                setSelectedIds([])
              }}
              className="min-h-11 border-b-2 border-transparent px-2 pt-2 text-body-2 text-gray-400 aria-pressed:border-black aria-pressed:text-fg-secondary"
            >
              {value === 'ideas' ? '저장한 아이디어' : '내가 쓴 댓글'}
              {count !== undefined && (
                <>
                  {' '}
                  <span className="text-body-2-sb">{count}</span>
                </>
              )}
            </button>
          )
        })}
      </div>
      {comments && mine.isPending ? (
        <main role="status" className="py-10 text-center text-body-2 text-fg-tertiary">
          댓글을 불러오는 중이에요
        </main>
      ) : comments && mine.isError && !mine.data ? (
        <main>
          <LoadError message="댓글을 불러오지 못했어요" onRetry={() => void mine.refetch()} />
        </main>
      ) : !comments && saved.isPending ? (
        <main
          role="status"
          className="motion-safe:animate-fade-in py-10 text-center text-body-2 text-fg-tertiary motion-safe:[animation-delay:300ms] motion-safe:[animation-fill-mode:backwards]"
        >
          저장한 아이디어를 불러오는 중이에요
        </main>
      ) : !comments && saved.isError && !saved.data ? (
        <main>
          <LoadError message="보관함을 불러오지 못했어요" onRetry={() => void saved.refetch()} />
        </main>
      ) : isEmpty ? (
        <main className="flex-1 px-5 pt-[min(12rem,25dvh)] pb-[max(20px,env(safe-area-inset-bottom))]">
          <ArchiveEmpty tab={tab} onGoHome={onGoHome} />
        </main>
      ) : (
        <main className="flex-1 px-5 pt-3 pb-10">
          <ArchiveList
            deleting={deleting}
            entries={entries}
            label={label}
            editing={editing}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
          />
        </main>
      )}
      {editing && (
        <div className="sticky bottom-0 bg-white px-5 pt-3 pb-[max(env(safe-area-inset-bottom),34px)]">
          <Button
            variant="outline"
            disabled={selectedIds.length === 0 || deleting}
            onClick={() => {
              setNotice(null)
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
        title={`${selection}를 삭제할까요?`}
        description="삭제하면 복구할 수 없어요"
        onConfirm={remove}
      />
      <Toast
        message={notice?.message ?? null}
        failed={notice?.failed}
        onClose={() => setNotice(null)}
        className={editing ? undefined : 'bottom-[max(42px,calc(env(safe-area-inset-bottom)+8px))]'}
      />
    </div>
  )
}
