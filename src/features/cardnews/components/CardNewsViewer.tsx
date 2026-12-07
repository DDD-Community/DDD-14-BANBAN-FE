import { useEffect, useState } from 'react'
import { useSnapIndex } from '@/shared/lib/useSnapIndex'
import { Button } from '@/shared/ui/button/Button'
import { Header } from '@/shared/ui/header/Header'
import { IconButton } from '@/shared/ui/icon-button/IconButton'
import { ProgressBar } from '@/shared/ui/progress-bar/ProgressBar'
import { Toast } from '@/shared/ui/toast/Toast'
import type { IdeaCard } from '../api'
import { saveToastMessage } from '../messages'
import type { CardNews } from '../model'
import { CardNewsSlide, cardNewsSlides } from './CardNewsSlide'
import { SLIDE } from './parts'

/** 장 아래 안내 문구. 피그마 상세화면 2~4 기준 */
const captions: Record<(typeof cardNewsSlides)[number], (data: CardNews) => string | null> = {
  cover: () => null,
  whyNow: (data) => `출처: ${data.whyNow.source}`,
  peopleSay: () => '글을 누르면 원문으로 이동해요',
  actionPlan: () => '저장하면 보관함에서 다시 볼 수 있어요',
}

interface CardNewsViewerProps {
  idea: IdeaCard
  onClose: () => void
  /** 바꾼 뒤의 저장 상태를 넘긴다 */
  onToggleSave: (saved: boolean) => void
  onOpenArchive: () => void
}

/**
 * 피그마 카드뉴스 상세화면 1~5 — 표지 + 3장을 넘겨 본다.
 * 옆으로 밀어도 되고 아래 이전·다음 버튼으로도 넘긴다(스크롤 스냅 + useSnapIndex).
 * 마지막 장 버튼은 '보관함에 저장'이고, 저장하면 '보관함에서 보기'(누르면 보관함으로 이동)로 바뀐다.
 * 저장·해제할 때마다 토스트가 뜬다.
 * 상세 화면 하단 버튼(DetailBottomCTA)과 같은 문구다. 저장 해제는 헤더 북마크에서 한다.
 */
export function CardNewsViewer({
  idea,
  onClose,
  onToggleSave,
  onOpenArchive,
}: CardNewsViewerProps) {
  const [width, setWidth] = useState<number>(SLIDE.width)
  const [toast, setToast] = useState<string | null>(null)
  const { listRef, index, onScroll, scrollToIndex } = useSnapIndex(
    cardNewsSlides.length,
    (list) => list.clientWidth,
  )
  const isFirst = index === 0
  const isLast = index === cardNewsSlides.length - 1

  // 장을 화면 너비에 맞춰 그리려고 목록 너비를 잰다
  useEffect(() => {
    const list = listRef.current
    if (!list || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width > 0) setWidth(entry.contentRect.width)
    })
    observer.observe(list)
    return () => observer.disconnect()
  }, [listRef])

  const toggleSave = (saved: boolean) => {
    onToggleSave(saved)
    setToast(saveToastMessage(saved))
  }

  const caption = captions[cardNewsSlides[index] ?? 'cover'](idea)

  return (
    <div className="flex min-h-dvh flex-col bg-real-white pt-[env(safe-area-inset-top)]">
      <Header
        title={<span className="sr-only">{idea.ideaName}</span>}
        onBack={onClose}
        backIcon="close"
        actions={
          <IconButton
            icon={idea.saved ? 'bookmark-filled' : 'bookmark-line'}
            label={idea.saved ? '보관함에서 빼기' : '보관함에 저장'}
            aria-pressed={idea.saved}
            onClick={() => toggleSave(!idea.saved)}
          />
        }
      />
      <main className="flex flex-1 flex-col pt-2">
        <ProgressBar total={cardNewsSlides.length} current={index + 1} className="mx-5" />
        <ul
          ref={listRef}
          aria-label={`${idea.ideaName} 카드뉴스`}
          onScroll={onScroll}
          className="mt-6 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {cardNewsSlides.map((kind) => (
            <li key={kind} className="w-full shrink-0 snap-start">
              <CardNewsSlide data={idea} kind={kind} width={width} />
            </li>
          ))}
        </ul>
        {caption && <p className="mt-6 px-5 text-center text-body-3 text-fg-tertiary">{caption}</p>}
      </main>
      <div className="sticky bottom-0 flex gap-2.5 bg-real-white px-5 pt-3 pb-[max(env(safe-area-inset-bottom),24px)]">
        {!isFirst && (
          <Button
            variant="outline"
            fullWidth={false}
            className="w-28"
            onClick={() => scrollToIndex(index - 1)}
          >
            이전
          </Button>
        )}
        {!isLast ? (
          <Button className="flex-1" onClick={() => scrollToIndex(index + 1)}>
            다음
          </Button>
        ) : idea.saved ? (
          <Button className="flex-1" onClick={onOpenArchive}>
            보관함에서 보기
          </Button>
        ) : (
          <Button className="flex-1" onClick={() => toggleSave(true)}>
            보관함에 저장
          </Button>
        )}
      </div>
      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}
