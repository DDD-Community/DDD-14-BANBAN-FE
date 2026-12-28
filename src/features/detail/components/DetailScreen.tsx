import { useState, type ReactNode } from 'react'
import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import {
  ideaQueryOptions,
  savedIdsQueryOptions,
  saveToastMessage,
  useToggleSaveIdea,
} from '@/features/idea'
import { cn } from '@/shared/lib/cn'
import { openInAppBrowser } from '@/shared/platform/in-app-browser'
import { openShareSheet } from '@/shared/platform/share'
import { Button } from '@/shared/ui/button/Button'
import { Header } from '@/shared/ui/header/Header'
import { IconButton } from '@/shared/ui/icon-button/IconButton'
import { Icon } from '@/shared/ui/icon/Icon'
import { Toast, type Notify } from '@/shared/ui/toast/Toast'
import { Cover, IdeaBody } from './IdeaBody'
import { SourcesSheet } from './SourcesSheet'

/**
 * 공유할 때 같이 보내는 주소.
 * TODO(공유 링크): 앱스토어·웹 주소가 정해지면 넣는다. 그 전에는 열리지 않는 주소를 보내지 않게 글만 공유한다.
 */
const SHARE_URL: string | undefined = undefined

interface DetailScreenProps {
  ideaId: string
  /** 홈이 라임으로 덮은 화면을 이어받아 걷어 내며 연다 */
  bloomed?: boolean
  onBack: () => void
  /** 본문 아래에 이어지는 하트·댓글. 안내 문구는 notify로 같은 토스트에 띄운다 */
  children?: (notify: Notify) => ReactNode
}

/** 아이디어 상세. 위 헤더와 아래 버튼은 스크롤해도 그대로 있다 */
export function DetailScreen({ ideaId, bloomed = false, onBack, children }: DetailScreenProps) {
  const { data: idea } = useSuspenseQuery(ideaQueryOptions(ideaId))
  const { data: savedIds } = useQuery(savedIdsQueryOptions())
  const saved = savedIds?.some((item) => item.ideaId === ideaId) ?? false
  const toggleSave = useToggleSaveIdea(ideaId)
  const [saveTouched, setSaveTouched] = useState(false)
  // 끝나면 꺼 둔다. 켜 둔 채면 댓글을 쓰고 아래 버튼이 다시 보일 때마다 나타나는 움직임이 되풀이된다
  const [blooming, setBlooming] = useState(bloomed)
  const [sourcesOpen, setSourcesOpen] = useState(false)
  const [toast, setToast] = useState<{ message: string; failed: boolean } | null>(null)
  const notify: Notify = (message, failed = false) => setToast({ message, failed })

  const handleToggleSave = () => {
    // 빠르게 두 번 눌러 저장하자마자 풀리는 일을 막는다
    if (toggleSave.isPending) return
    setSaveTouched(true)
    toggleSave.mutate(!saved, {
      onSuccess: () => notify(saveToastMessage(!saved)),
      onError: () => notify(saveToastMessage(!saved, true), true),
    })
  }

  const handleShare = () => {
    openShareSheet({ title: '뜰각', text: `${idea.name}\n${idea.hook}`, url: SHARE_URL })
      .then((result) => {
        if (result === 'copied') notify('공유할 내용을 복사했어요')
      })
      .catch(() => notify('공유하지 못했어요', true))
  }

  return (
    <div
      data-blooming={blooming || undefined}
      onAnimationEnd={({ animationName }) => animationName === 'bloom-fall' && setBlooming(false)}
      className="group/detail mx-auto min-h-dvh max-w-[480px] bg-white"
    >
      {blooming && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-50 animate-bloom-clear bg-lime"
        />
      )}
      <div className="sticky top-0 z-10 bg-real-white pt-[env(safe-area-inset-top)]">
        <Header
          title={null}
          titleAs="div"
          className="blooming:animate-bloom-appear"
          onBack={onBack}
          actions={
            <>
              <IconButton
                icon={saved ? 'bookmark-filled' : 'bookmark-line'}
                label={saved ? '보관함에서 빼기' : '보관함에 저장'}
                onClick={handleToggleSave}
                className={cn(saved && saveTouched && 'animate-pop motion-reduce:animate-none')}
              />
              <IconButton icon="share" label="공유하기" onClick={handleShare} />
            </>
          }
        />
      </div>
      <main>
        <Cover idea={idea} />
        <div className="blooming:animate-bloom-appear">
          <IdeaBody idea={idea} onOpenSources={() => setSourcesOpen(true)} />
          {children?.(notify)}
        </div>
      </main>
      {/* 피그마 BottomCTA. 댓글을 쓰는 동안에는 키보드 위로 올라오지 않게 숨긴다 */}
      <div className="sticky bottom-0 z-10 flex gap-2.5 bg-real-white px-5 pt-3 pb-[max(20px,env(safe-area-inset-bottom))] group-has-[textarea:focus]/detail:hidden blooming:*:animate-bloom-appear">
        <Button
          onClick={handleToggleSave}
          className={cn(
            'h-[54px] flex-1 transition-colors duration-200',
            saved && 'bg-gray-100 active:bg-gray-200',
          )}
        >
          {saved ? '저장했어요' : '보관함에 저장'}
        </Button>
        <Button
          variant="outline"
          fullWidth={false}
          className="size-[54px] px-0 text-navy"
          aria-label="공유하기"
          onClick={handleShare}
        >
          <Icon name="share" />
        </Button>
      </div>
      <SourcesSheet
        open={sourcesOpen}
        onOpenChange={setSourcesOpen}
        sources={idea.sources}
        onOpenSource={(url) =>
          void openInAppBrowser(url).catch(() => notify('글을 열지 못했어요', true))
        }
      />
      <Toast
        message={toast?.message ?? null}
        failed={toast?.failed}
        onClose={() => setToast(null)}
      />
    </div>
  )
}

/** loader가 아이디어를 받는 동안 보여 줄 자리 */
export function DetailScreenSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="불러오는 중"
      className="mx-auto min-h-dvh max-w-[480px] bg-white"
    >
      <div className="h-[calc(env(safe-area-inset-top)+40px)] bg-real-white" />
      <div className="flex h-[270px] flex-col justify-end gap-3 bg-linear-to-b from-lime to-white px-5 pb-5">
        <div className="h-7 w-16 rounded-lg bg-black/10" />
        <div className="h-10 w-60 rounded-lg bg-black/10" />
        <div className="h-5 w-44 rounded-lg bg-black/10" />
      </div>
      {[0, 1].map((section) => (
        <div
          key={section}
          className="flex animate-pulse flex-col gap-4 p-7 motion-reduce:animate-none"
        >
          <div className="h-6 w-40 rounded-lg bg-gray-150" />
          <div className="h-24 rounded-lg bg-gray-150" />
        </div>
      ))}
    </div>
  )
}
