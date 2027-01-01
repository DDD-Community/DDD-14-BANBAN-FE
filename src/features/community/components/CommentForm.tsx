import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { Icon } from '@/shared/ui/icon/Icon'
import type { Notify } from '@/shared/ui/toast/Toast'
import { revealAboveKeyboard } from '../lib/revealAboveKeyboard'
import { MAX_COMMENT_LENGTH } from '../model'
import { useWriteComment } from '../mutations'

interface CommentFormProps {
  ideaId: string
  /** 있으면 이 댓글의 답글을 쓴다. 열리자마자 키보드를 올린다 */
  parentId?: string
  onNotify: Notify
  onWritten?: (commentId: string) => void
}

/** 피그마 place holder(Text Field + register button). 댓글과 답글이 같이 쓴다 */
export function CommentForm({ ideaId, parentId, onNotify, onWritten }: CommentFormProps) {
  const [text, setText] = useState('')
  const field = useRef<HTMLTextAreaElement>(null)
  const [focused, setFocused] = useState(false)
  const write = useWriteComment(ideaId, parentId)
  const kind = parentId ? '답글' : '댓글'

  // 아이폰은 누른 동작이 이어지는 동안 포커스를 줘야 키보드가 올라온다
  useLayoutEffect(() => {
    if (!parentId) return
    field.current?.focus({ preventScroll: true })
  }, [parentId])

  useEffect(() => {
    // 답글이면 어떤 댓글에 다는지 보이게 그 댓글째로 올린다
    const item = focused && field.current?.closest<HTMLElement>(parentId ? 'li' : 'form')
    if (item) return revealAboveKeyboard(item)
  }, [focused, parentId])

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const content = text.trim()
    // 빈 댓글은 눌러도 아무 일도 일어나지 않는다(확정 디자인 메모)
    if (!content || write.isPending) return
    // 키보드에 토스트가 가리지 않게 먼저 내린다
    field.current?.blur()
    write.mutate(content, {
      onSuccess: ({ id }) => {
        setText('')
        onNotify('댓글을 등록했어요')
        onWritten?.(id)
      },
      onError: () => onNotify(`${kind}을 등록하지 못했어요`, true),
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      // 헤더 아래에 '여러분의 생각은?'까지 보이는 높이
      className="-mr-1 flex scroll-mt-[calc(env(safe-area-inset-top)+104px)] items-center gap-1"
    >
      {/* 글이 길어지면 5줄까지 늘어난다. 같은 글을 뒤에 겹쳐 그려 높이를 맞춘다 */}
      <div className="grid min-w-0 flex-1 rounded-lg border border-gray-300 bg-real-white text-body-2 focus-within:border-gray-700 *:col-start-1 *:row-start-1 *:max-h-[122px] *:px-4 *:py-3 *:wrap-anywhere *:whitespace-pre-wrap">
        <span aria-hidden className="invisible overflow-hidden">
          {`${text} `}
        </span>
        <textarea
          ref={field}
          rows={1}
          value={text}
          // 아이폰이 스스로 하는 스크롤과 겹치면 화면이 떨려서, 누른 자리에 바로 포커스를 주지 않고 스크롤 없이 준다
          onMouseDown={(event) => {
            if (document.activeElement !== event.currentTarget) event.preventDefault()
          }}
          onClick={(event) => event.currentTarget.focus({ preventScroll: true })}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(event) => setText(event.target.value)}
          // 보내는 동안 고친 글은 등록되지 않고 지워져서 잠깐 막는다
          readOnly={write.isPending}
          maxLength={MAX_COMMENT_LENGTH}
          aria-label={`${kind} 쓰기`}
          placeholder={parentId ? undefined : '이 아이디어, 어떻게 생각하세요?'}
          className="resize-none bg-transparent text-fg-primary outline-none placeholder:text-fg-disabled"
        />
      </div>
      <button
        type="submit"
        aria-label={`${kind} 등록`}
        className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-lime text-fg-primary outline-none before:absolute before:-inset-1 before:content-[''] focus-visible:ring-2 focus-visible:ring-gray-900 active:bg-lime-200"
        // 마우스로 누를 때 입력칸 포커스가 먼저 풀려 화면이 밀리지 않게 한다
        onMouseDown={(event) => event.preventDefault()}
      >
        <Icon name="arrow-up" size={20} />
      </button>
    </form>
  )
}
