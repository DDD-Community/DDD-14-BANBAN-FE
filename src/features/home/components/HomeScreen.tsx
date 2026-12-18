import { useState } from 'react'
import { useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import {
  ideaKeys,
  saveToastMessage,
  todayIdeasQueryOptions,
  useToggleSaveIdea,
  type IdeaCard,
} from '@/features/cardnews'
import { Header, HeaderTextButton } from '@/shared/ui/header/Header'
import { IconButton } from '@/shared/ui/icon-button/IconButton'
import { LoadError } from '@/shared/ui/load-error/LoadError'
import { Toast } from '@/shared/ui/toast/Toast'
import { keywordRankingsQueryOptions } from '../queries'
import { IdeaDeck } from './IdeaDeck'
import { KeywordSection, KeywordSectionSkeleton } from './KeywordSection'
import { NextIdeaCountdown } from './NextIdeaCountdown'
import { TodayHeading } from './TodayHeading'

interface HomeScreenProps {
  getIdeaHref: (idea: IdeaCard) => string
  onOpenArchive: () => void
  onOpenSettings: () => void
  /** 처음 보여 줄 오늘의 아이디어 카드 번호(0부터) */
  cardIndex?: number
  /** 오늘의 아이디어 카드를 넘기면 알린다. 상세에서 돌아왔을 때 보던 카드를 보여 주려고 쓴다 */
  onCardIndexChange?: (index: number) => void
}

/**
 * 홈 화면. 오늘의 아이디어는 라우트 loader가 미리 받아 두고(Suspense),
 * 키워드 순위는 따로 받아서 늦게 와도 카드가 먼저 보이게 한다.
 */
export function HomeScreen({
  getIdeaHref,
  onOpenArchive,
  onOpenSettings,
  cardIndex,
  onCardIndexChange,
}: HomeScreenProps) {
  const queryClient = useQueryClient()
  const { data: today } = useSuspenseQuery(todayIdeasQueryOptions())
  const keywords = useQuery(keywordRankingsQueryOptions())
  const toggleSave = useToggleSaveIdea()
  const [toast, setToast] = useState<string | null>(null)

  // 카드뉴스 상세와 같은 토스트를 저장·해제 둘 다 띄운다
  const handleToggleSave = (idea: IdeaCard) => {
    const saved = !idea.saved
    toggleSave.mutate(
      { id: idea.id, saved },
      {
        onSuccess: () => setToast(saveToastMessage(saved)),
        onError: () => setToast(saveToastMessage(saved, true)),
      },
    )
  }

  return (
    <div className="flex min-h-dvh flex-col bg-real-white pt-[env(safe-area-inset-top)]">
      {/* 디자인 QA(12/17): 좌우 여백 20px, 왼쪽 로고 글자 없음, 설정은 더보기 아이콘 */}
      <Header
        title={<span className="sr-only">뜰각</span>}
        titleAs="p"
        className="px-5"
        actions={
          <>
            <HeaderTextButton onClick={onOpenArchive}>보관함</HeaderTextButton>
            <IconButton icon="more" label="설정" onClick={onOpenSettings} />
          </>
        }
      />
      <main className="flex flex-col px-5 pt-2 pb-10">
        <section className="flex flex-col gap-5">
          <TodayHeading date={today.date} interest={today.interest} />
          {/* 남은 시간은 카드 묶음과 붙여 12px 간격으로 둔다 */}
          <div className="flex flex-col gap-3">
            {today.nextIdeaAt && (
              <NextIdeaCountdown
                target={today.nextIdeaAt}
                onEnd={() => void queryClient.invalidateQueries({ queryKey: ideaKeys.today() })}
              />
            )}
            {today.ideas.length > 0 ? (
              <IdeaDeck
                ideas={today.ideas}
                getHref={getIdeaHref}
                onToggleSave={handleToggleSave}
                initialIndex={cardIndex}
                onIndexChange={onCardIndexChange}
              />
            ) : (
              <p className="flex h-[326px] items-center justify-center rounded-lg bg-gray-100 text-body-2 text-fg-tertiary">
                오늘의 아이디어를 준비하고 있어요
              </p>
            )}
          </div>
        </section>
        {keywords.isSuccess ? (
          <KeywordSection rankings={keywords.data} className="pt-6" />
        ) : keywords.isError ? (
          <div className="pt-6">
            <LoadError
              message="키워드를 불러오지 못했어요"
              onRetry={() => void keywords.refetch()}
            />
          </div>
        ) : (
          <KeywordSectionSkeleton className="pt-6" />
        )}
      </main>
      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}

/** loader가 아이디어를 받는 동안 보여 줄 자리. 카드와 같은 크기를 잡아 화면이 튀지 않게 한다 */
export function HomeScreenSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="불러오는 중"
      className="flex min-h-dvh flex-col bg-real-white px-5 pt-[calc(env(safe-area-inset-top)+64px)]"
    >
      <div className="h-[46px] w-48 rounded bg-gray-100" />
      <div className="mt-6 h-5 w-40 rounded bg-gray-100" />
      <div className="mt-6 h-[400px] w-[320px] rounded-lg bg-gray-100" />
    </div>
  )
}
