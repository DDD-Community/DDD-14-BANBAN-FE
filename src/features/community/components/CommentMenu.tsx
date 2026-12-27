import { useState } from 'react'
import { BottomSheet, SheetClose, SheetRow } from '@/shared/ui/bottom-sheet/BottomSheet'
import { Button } from '@/shared/ui/button/Button'
import { CheckCircle } from '@/shared/ui/check-circle/CheckCircle'
import { Icon } from '@/shared/ui/icon/Icon'
import { ConfirmModal } from '@/shared/ui/modal/Modal'
import type { Notify } from '@/shared/ui/toast/Toast'
import { reportReasons, type Comment, type ReportReason } from '../model'
import { useBlockUser, useDeleteComment, useReportComment } from '../mutations'

type Step = 'menu' | 'report' | 'block' | 'delete'

interface CommentMenuProps {
  ideaId: string
  /** 점 세 개를 누른 댓글. 없으면 닫혀 있다 */
  comment: Comment | null
  onClose: () => void
  onNotify: Notify
}

/**
 * 댓글의 점 세 개를 눌렀을 때.
 * 남의 댓글은 신고(이유 고르기)·차단(한 번 더 확인), 내 댓글은 삭제(한 번 더 확인).
 */
export function CommentMenu({ ideaId, comment, onClose, onNotify }: CommentMenuProps) {
  const [step, setStep] = useState<Step>('menu')
  const [reason, setReason] = useState<ReportReason | null>(null)
  // 창이 내려가는 동안에도 내용이 남아 있게 마지막으로 누른 댓글을 기억한다
  const [target, setTarget] = useState(comment)
  // 같은 댓글을 다시 눌러도 처음 메뉴부터 보이게, 새로 열릴 때마다 되돌린다
  const [previous, setPrevious] = useState(comment)
  if (comment !== previous) {
    setPrevious(comment)
    if (comment) {
      setTarget(comment)
      setStep('menu')
      setReason(null)
    }
  }

  const deleteComment = useDeleteComment(ideaId)
  const reportComment = useReportComment()
  const blockUser = useBlockUser(ideaId)

  if (!target) return null
  const open = comment !== null
  const { nickname } = target.author
  const closeOnDismiss = (next: boolean) => {
    if (!next) onClose()
  }

  const report = () => {
    if (!reason) return
    onClose()
    reportComment.mutate(
      { comment: target, reason },
      {
        onSuccess: () => onNotify('신고를 정상적으로 접수했어요'),
        onError: () => onNotify('신고하지 못했어요', true),
      },
    )
  }

  return (
    <>
      <BottomSheet
        open={open && step === 'menu'}
        onOpenChange={closeOnDismiss}
        title="댓글 메뉴"
        hideTitle
      >
        {target.mine ? (
          <SheetRow onClick={() => setStep('delete')}>
            <Icon name="trash" className="text-navy" />
            삭제하기
          </SheetRow>
        ) : (
          <>
            <SheetRow onClick={() => setStep('report')}>
              <Icon name="siren" className="text-navy" />
              신고하기
            </SheetRow>
            <SheetRow onClick={() => setStep('block')} className="text-red">
              <Icon name="block" />
              <span className="min-w-0 truncate">{nickname}님 차단하기</span>
            </SheetRow>
          </>
        )}
        <SheetClose asChild>
          <Button variant="tertiary" size="medium">
            닫기
          </Button>
        </SheetClose>
      </BottomSheet>

      <BottomSheet
        open={open && step === 'report'}
        onOpenChange={closeOnDismiss}
        title="사용자를 신고하는 이유를 선택해주세요"
      >
        <div role="radiogroup" aria-label="신고 이유">
          {reportReasons.map(({ value, label }) => (
            <SheetRow key={value} asChild>
              <label>
                <input
                  type="radio"
                  name="report-reason"
                  value={value}
                  checked={reason === value}
                  onChange={() => setReason(value)}
                  className="sr-only"
                />
                <CheckCircle checked={reason === value} tone="black" />
                {label}
              </label>
            </SheetRow>
          ))}
        </div>
        <Button size="medium" disabled={!reason} onClick={report}>
          신고하기
        </Button>
      </BottomSheet>

      <ConfirmModal
        open={open && step === 'block'}
        onOpenChange={closeOnDismiss}
        title={`${nickname}님을 차단할까요?`}
        description={
          <>
            이 사용자의 댓글이 노출되지 않아요.
            <br />
            차단은 다시 해제할 수 없어요.
          </>
        }
        confirmLabel="차단하기"
        onConfirm={() =>
          blockUser.mutate(target, {
            onSuccess: () => onNotify('차단을 완료했어요'),
            onError: () => onNotify('차단하지 못했어요', true),
          })
        }
      />
      <ConfirmModal
        open={open && step === 'delete'}
        onOpenChange={closeOnDismiss}
        title="작성한 댓글을 삭제하시겠어요?"
        onConfirm={() =>
          deleteComment.mutate(target, {
            onSuccess: () => onNotify('댓글을 삭제했어요'),
            onError: () => onNotify('댓글을 삭제하지 못했어요', true),
          })
        }
      />
    </>
  )
}
