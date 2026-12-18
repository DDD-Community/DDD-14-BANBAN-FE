import { useState, type MouseEvent, type ReactNode } from 'react'
import { useRouter } from '@tanstack/react-router'
import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/icon/Icon'
import type { CardNewsPost } from '../model'

/** 썸네일 디자인 기준 크기(px). 다른 크기는 이 상자를 통째로 확대·축소해서 그린다. */
export const COVER = { width: 320, height: 400 }
/** 상세 장 디자인 기준 크기(px) */
export const SLIDE = { width: 393, height: 491.25 }

/** 표지 왼쪽 위 키워드 칩 (#MCP). 모든 테마 공통. */
export function KeywordChip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded border border-gray-300 bg-gray-50 px-2 py-0.5 text-[10px] leading-4 font-bold tracking-[-0.005em] text-fg-primary',
        className,
      )}
    >
      {children}
    </span>
  )
}

/** 표지 오른쪽 위 저장 버튼(48px 반투명 원). 저장하면 라임색으로 채운다. */
export function CoverBookmark({
  saved,
  onToggle,
  className,
}: {
  saved: boolean
  onToggle: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      aria-label={saved ? '보관함에서 빼기' : '보관함에 저장'}
      aria-pressed={saved}
      onClick={onToggle}
      className={cn(
        // 홈 카드 덱(261px)에서 카드 우측 상단 16px, 터치 영역 48px이 되도록 320px 기준 값으로 적는다(디자인 QA 12/18)
        'absolute top-5 right-5 z-10 flex size-[59px] items-center justify-center rounded-full bg-real-white/30',
        'outline-none focus-visible:ring-2 focus-visible:ring-lime',
        className,
      )}
    >
      <Icon
        name={saved ? 'bookmark-filled' : 'bookmark'}
        size={29}
        className={saved ? 'text-lime' : 'text-fg-primary'}
      />
    </button>
  )
}

/**
 * 표지의 '자세히 보기' 링크. 카드 전체를 누를 수 있도록 링크의 누르는 영역을 카드 크기로 넓힌다.
 * 저장 버튼은 z-10으로 그 위에 둔다.
 * 앱(Capacitor)에서는 페이지를 새로 불러오면 안 되므로 라우터로 이동한다.
 * 라우터가 없는 곳(Storybook·단위 테스트)에서는 일반 링크로 동작한다.
 */
export function DetailLink({
  href,
  title,
  className,
}: {
  href: string
  /** 스크린 리더용 — 어떤 카드의 상세인지 */
  title: string
  className?: string
}) {
  const router = useRouter({ warn: false })

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // 새 탭 열기(⌘·Ctrl 클릭 등)는 브라우저 기본 동작에 맡긴다
    if (!router || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    void router.navigate({ href, viewTransition: true })
  }

  return (
    <a
      href={href}
      onClick={handleClick}
      className={cn(
        'flex items-center justify-end gap-1 text-chips outline-none',
        'after:absolute after:inset-0 after:rounded-[inherit] after:content-[""] focus-visible:after:ring-2 focus-visible:after:ring-lime',
        className,
      )}
    >
      자세히 보기
      <span className="sr-only">: {title}</span>
      <Icon name="chevron-forward" size={18} />
    </a>
  )
}

/** 출처 줄 — 출처·날짜 + 원문 링크 아이콘. separator로 테마마다 다른 구분(공백·가운뎃점)을 맞춘다. */
export function PostMeta({
  post,
  separator = ' ',
  className,
}: {
  post: CardNewsPost
  separator?: string
  className?: string
}) {
  return (
    <span className={cn('flex items-center text-caption', className)}>
      {post.source}
      {post.date && `${separator}${post.date}`}
      <Icon name="chevron-forward" size={18} />
    </span>
  )
}

/** 장 전체를 감싸는 링크 없는 틀. 원문 링크는 게시글 단위로 건다. */
export function PostLink({
  post,
  className,
  children,
}: {
  post: CardNewsPost
  className?: string
  children: ReactNode
}) {
  return (
    <a
      href={post.url}
      target="_blank"
      rel="noreferrer"
      className={cn('outline-none focus-visible:ring-2 focus-visible:ring-lime', className)}
    >
      {children}
      <span className="sr-only">(원문 새 창)</span>
    </a>
  )
}

/**
 * 카드 표지 사진. 서버 사진(구글 드라이브)을 못 불러오면 분야별 내장 사진으로 바꿔 그린다.
 */
export function CoverImage({
  src,
  fallback,
  className,
}: {
  src: string
  fallback?: string
  className?: string
}) {
  const [failed, setFailed] = useState<string>()
  const current = failed === src && fallback ? fallback : src
  return (
    <img
      src={current}
      alt=""
      className={className}
      onError={() => {
        if (current !== fallback) setFailed(src)
      }}
    />
  )
}
