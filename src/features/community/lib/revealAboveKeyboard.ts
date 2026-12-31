/** 입력칸과 키보드 사이 간격(px) */
const GAP = 12
/** 키보드가 다 올라올 때까지 기다리는 시간(ms) */
const KEYBOARD_MS = 1000
/** 아이폰에서 키보드와 그 위 도구 막대를 뺀 화면 비율. 앱이 키보드 높이를 늦게 알리거나 못 알려도 가리지 않게 한다 */
const VISIBLE_RATIO = 0.54

/**
 * 글을 쓸 곳을 헤더 아래로 올려 키보드에 가리지 않게 한다.
 * 댓글이 길거나 답글이 펼쳐져 다 안 들어가면 입력칸(item의 맨 아래)이 키보드 위에 오도록 맞춘다.
 * 헤더 높이는 item의 scroll-margin-top으로 받는다. 돌려준 함수를 부르면 멈춘다.
 */
export function revealAboveKeyboard(item: HTMLElement) {
  const viewport = window.visualViewport
  const screenHeight = document.documentElement.clientHeight
  const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  const reveal = () => {
    const { top, bottom, height } = item.getBoundingClientRect()
    const viewTop = viewport?.offsetTop ?? 0
    const viewHeight =
      Math.min(viewport?.height ?? screenHeight, screenHeight * VISIBLE_RATIO) - GAP
    const header = Number.parseFloat(getComputedStyle(item).scrollMarginTop) || 0
    const fits = header + height <= viewHeight
    window.scrollBy({
      top: fits ? top - viewTop - header : bottom - viewTop - viewHeight,
      behavior: smooth ? 'smooth' : 'auto',
    })
  }

  reveal()
  // 키보드가 올라와 보이는 높이가 바뀌면 다시 맞춘다. 그 뒤에는 사용자가 스크롤한 자리를 건드리지 않는다
  viewport?.addEventListener('resize', reveal)
  const stop = () => viewport?.removeEventListener('resize', reveal)
  const timer = window.setTimeout(stop, KEYBOARD_MS)
  return () => {
    window.clearTimeout(timer)
    stop()
  }
}
