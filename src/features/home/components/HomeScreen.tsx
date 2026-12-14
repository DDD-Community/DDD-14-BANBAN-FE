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
}

/**
 * 홈 화면. 오늘의 아이디어는 라우트 loader가 미리 받아 두고(Suspense),
 * 키워드 순위는 따로 받아서 늦게 와도 카드가 먼저 보이게 한다.
 */
export function HomeScreen({ getIdeaHref, onOpenArchive, onOpenSettings }: HomeScreenProps) {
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
      <Header
        title="뜰각"
        titleAs="p"
        actions={
          <>
            <HeaderTextButton onClick={onOpenArchive}>보관함</HeaderTextButton>
            <IconButton icon="setting" label="설정" onClick={onOpenSettings} />
          </>
        }
      />
      <main className="flex flex-col gap-6 px-5 pt-2 pb-10">
        <section className="flex flex-col gap-6">
          <TodayHeading date={today.date} interest={today.interest} />
          {today.nextIdeaAt && (
            <NextIdeaCountdown
              target={today.nextIdeaAt}
              onEnd={() => void queryClient.invalidateQueries({ queryKey: ideaKeys.today() })}
            />
          )}
          {today.ideas.length > 0 ? (
            <IdeaDeck ideas={today.ideas} getHref={getIdeaHref} onToggleSave={handleToggleSave} />
          ) : (
            <p className="flex h-[400px] items-center justify-center rounded-lg bg-gray-100 text-body-2 text-fg-tertiary">
              오늘의 아이디어를 준비하고 있어요
            </p>
          )}
        </section>
        {keywords.isSuccess ? (
          <KeywordSection
            rankings={keywords.data.rankings}
            aggregatedAt={keywords.data.aggregatedAt}
          />
        ) : keywords.isError ? (
          <LoadError message="키워드를 불러오지 못했어요" onRetry={() => void keywords.refetch()} />
        ) : (
          <KeywordSectionSkeleton />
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
