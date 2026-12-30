import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useQueries, useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { NotificationPermissionBanner } from '@/features/account/public'
import { Link } from '@tanstack/react-router'
import {
  ideaKeys,
  ideaQueryOptions,
  recentIdeasQueryOptions,
  type IdeaSummary,
} from '@/features/idea'
import { cn } from '@/shared/lib/cn'
import { daysAgo } from '@/shared/lib/date'
import { useToday } from '@/shared/lib/useToday'
import { Button } from '@/shared/ui/button/Button'
import { Header } from '@/shared/ui/header/Header'
import { IconButton } from '@/shared/ui/icon-button/IconButton'
import { Icon } from '@/shared/ui/icon/Icon'
import { prefersReducedMotion } from '../lib/motion'
import { Bloom } from './Bloom'
import { IdeaWheel } from './IdeaWheel'

/** 휠이 돌아와 멈추는 움직임은 앱을 켜고 처음 한 번만 보여 준다. 보관함에서 돌아올 때 화면과 같이 움직이면 어수선하다 */
let hasSpunIn = false

interface HomeScreenProps {
  getIdeaHref: (idea: IdeaSummary) => string
  /** '아이디어 보기'를 눌러 고른 점이 화면을 라임으로 다 덮으면 부른다. 이때 상세로 넘긴다 */
  onOpenIdea: (idea: IdeaSummary) => void
  /** 처음 보여 줄 아이디어. 상세에서 돌아왔을 때 보던 아이디어 */
  ideaId?: string
  /** 처음 보여 줄 날짜. 새 아이디어 알림을 눌렀을 때 그날의 첫 아이디어를 보여 준다 */
  date?: string
  /** 고르기가 끝난 아이디어. 날짜가 바뀌어 처음부터 다시 보여 줄 때는 undefined */
  onIdeaChange: (ideaId: string | undefined) => void
  onOpenSettings: () => void
  onOpenNotifications: () => void
  onOpenArchive: () => void
  /** 안 읽은 알림이 있으면 종에 빨간 점을 붙인다 */
  hasUnread?: boolean
}

/** 홈. 최근 3일 치 아이디어를 휠에서 골라 상세로 간다. 열 때마다 최신 아이디어부터 보여 준다 */
export function HomeScreen({
  getIdeaHref,
  onOpenIdea,
  ideaId,
  date,
  onIdeaChange,
  onOpenSettings,
  onOpenNotifications,
  onOpenArchive,
  hasUnread = false,
}: HomeScreenProps) {
  const client = useQueryClient()
  const { data: ideas } = useSuspenseQuery(recentIdeasQueryOptions())
  const [selectedId, setSelectedId] = useState(
    () => ideas.find((idea) => (ideaId ? idea.id === ideaId : idea.date === date))?.id,
  )
  const today = useToday(() => {
    setSelectedId(undefined)
    onIdeaChange(undefined)
    void client.invalidateQueries({ queryKey: ideaKeys.recent() })
  })
  // 고른 것이 없거나 3일이 지나 목록에서 내려갔으면 최신 아이디어
  const index = Math.max(
    ideas.findIndex((idea) => idea.id === selectedId),
    0,
  )
  const idea = ideas[index]
  // 목록에는 키워드 설명이 없어 상세에서 가져온다. 위아래 아이디어까지 받아 두면 휠을 돌려도 설명이 바로 바뀌고 상세도 바로 열린다
  const details = useQueries({
    queries: ideas.slice(Math.max(index - 1, 0), index + 2).map(({ id }) => ideaQueryOptions(id)),
  })
  const description = details.find(({ data }) => data?.id === idea?.id)?.data?.description

  const [spinIn] = useState(() => !hasSpunIn && !ideaId && !date)
  useEffect(() => {
    hasSpunIn = true
  }, [])

  const main = useRef<HTMLElement>(null)
  const [bloom, setBloom] = useState<{ x: number; y: number } | null>(null)
  const handleOpen = (event: MouseEvent) => {
    const dot = main.current?.querySelector('[data-selected-dot]')
    // 새 탭으로 열거나 '동작 줄이기'를 켰으면 전환 없이 링크대로 간다
    const newTab = event.metaKey || event.ctrlKey || event.shiftKey
    if (!idea || !dot || newTab || prefersReducedMotion()) return
    event.preventDefault()
    const { left, top, width, height } = dot.getBoundingClientRect()
    setBloom({ x: left + width / 2, y: top + height / 2 })
    // 돌아왔을 때 보던 아이디어가 그대로 있게 주소에 남긴다
    onIdeaChange(idea.id)
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col bg-white pt-[env(safe-area-inset-top)]">
      <Header
        title={<span className="sr-only">뜰각</span>}
        titleAs="p"
        leading={<IconButton icon="menu" label="설정" onClick={onOpenSettings} />}
        actions={
          <>
            <IconButton
              icon="notification"
              label={hasUnread ? '알림함, 안 읽은 알림 있음' : '알림함'}
              onClick={onOpenNotifications}
              className={cn(
                hasUnread &&
                  'after:absolute after:top-0 after:right-0 after:size-1 after:rounded-full after:bg-red',
              )}
            />
            <IconButton icon="archive" label="보관함" onClick={onOpenArchive} />
          </>
        }
      />
      <NotificationPermissionBanner onOpenSettings={onOpenSettings} />
      <main ref={main} className="flex flex-1 flex-col">
        <HomeTitle daysBefore={idea ? daysAgo(idea.date, today) : 0} />
        {idea ? (
          <>
            <IdeaWheel
              // 새 아이디어가 들어와 순서가 밀리면 휠을 다시 만들어 고른 자리를 맞춘다
              key={ideas[0]?.id}
              ideas={ideas}
              initialIndex={index}
              spinIn={spinIn}
              onIndexChange={(next) => setSelectedId(ideas[next]?.id)}
              onSettle={(next) => onIdeaChange(ideas[next]?.id)}
              className="min-h-[250px] flex-1"
            />
            <div className="shrink-0 px-5 pb-[max(20px,env(safe-area-inset-bottom))]">
              {/* 설명이 길면 카드가 위로만 늘어난다. 휠과 버튼 자리는 아이디어를 바꿔도 그대로다 */}
              <div className="relative h-20">
                <DescriptionCard
                  lines={[description, idea.solution]}
                  className="absolute inset-x-0 bottom-0"
                />
              </div>
              <Button asChild className="mt-[42px]">
                <Link to={getIdeaHref(idea)} onClick={handleOpen}>
                  아이디어 보기
                </Link>
              </Button>
            </div>
            {bloom && <Bloom {...bloom} onCovered={() => onOpenIdea(idea)} />}
          </>
        ) : (
          <p className="m-auto pb-40 text-body-1 text-fg-tertiary">
            오늘의 아이디어를 준비하고 있어요
          </p>
        )}
      </main>
    </div>
  )
}

/** 피그마 Home Title. 고른 아이디어가 나온 날에 따라 '오늘의'가 'N일 전'으로 바뀐다 */
function HomeTitle({ daysBefore }: { daysBefore: number }) {
  return (
    <h1 className="mt-[33px] flex items-center gap-1 px-5 text-title-1 whitespace-nowrap text-gray-700">
      <span
        key={daysBefore}
        className="flex animate-fade-in items-center gap-1 motion-reduce:animate-none"
      >
        {daysBefore > 0 ? (
          `${daysBefore}일 전`
        ) : (
          <>
            <Icon name="fire" size={30} className="text-navy" />
            오늘의
          </>
        )}
      </span>{' '}
      <span className="bg-lime-200 text-real-black">뜰각은?</span>
    </h1>
  )
}

/** 피그마 Description Card. 첫 줄은 키워드, 둘째 줄은 아이디어 설명. 아직 못 받은 줄은 비워 둔다 */
function DescriptionCard({
  lines,
  className,
}: {
  lines: (string | undefined)[]
  className?: string
}) {
  return (
    <ul
      className={cn(
        'flex flex-col gap-2 rounded-2xl bg-real-white py-4 pr-4 pl-[29px] text-body-2 text-fg-secondary shadow-card',
        className,
      )}
    >
      {lines.filter(Boolean).map((line) => (
        <li
          key={line}
          className="relative animate-fade-in before:absolute before:top-[9px] before:-left-3 before:size-[3px] before:rounded-full before:bg-fg-secondary motion-reduce:animate-none"
        >
          <span className="line-clamp-2">{line}</span>
        </li>
      ))}
    </ul>
  )
}

/** loader가 아이디어를 받는 동안 보여 줄 자리 */
export function HomeScreenSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="불러오는 중"
      className="mx-auto flex min-h-dvh max-w-[480px] flex-col bg-white px-5 pt-[calc(env(safe-area-inset-top)+73px)] pb-[max(20px,env(safe-area-inset-bottom))]"
    >
      <div className="h-[39px] w-48 animate-pulse rounded-lg bg-gray-150 motion-reduce:animate-none" />
      <div className="flex flex-1 animate-pulse flex-col items-start justify-center gap-10 pl-[104px] motion-reduce:animate-none">
        <div className="h-7 w-24 rounded-lg bg-gray-150" />
        <div className="h-14 w-52 rounded-lg bg-gray-150" />
        <div className="h-10 w-36 rounded-lg bg-gray-150" />
      </div>
      <div className="h-20 rounded-2xl bg-real-white shadow-card" />
      <div className="mt-[42px] h-14 rounded-2xl bg-gray-150" />
    </div>
  )
}
