/** 입력칸과 키보드 사이 간격(px) */
const GAP = 12
/** 화면 높이가 이만큼(ms) 바뀌지 않으면 키보드가 다 올라온 것으로 본다 */
const SETTLED_MS = 200
/** 아이폰에서 키보드와 그 위 도구 막대를 뺀 화면 비율. 키보드가 다 올라오기 전에 미리 자리를 잡는 데 쓴다 */
const VISIBLE_RATIO = 0.54

/**
 * 글을 쓸 곳이 키보드에 가리면 입력칸(item의 맨 아래)이 키보드 바로 위에 오게 올린다. 이미 다 보이면 움직이지 않는다.
 *
 * 키보드가 올라오는 동안 화면 높이는 여러 번 바뀐다. 그때마다 움직이면 스크롤이 끊겨 보여서,
 * 예상 높이로 한 번만 움직이고 다 올라온 뒤에도 가려져 있을 때만 한 번 더 맞춘다.
 *
 * 화면 맨 아래라 더 올릴 수 없으면 모자란 만큼만 구역 아래에 여백을 둔다.
 * 헤더 높이는 item의 scroll-margin-top으로 받는다. 돌려준 함수를 부르면 멈추고 여백을 치운다.
 */
export function revealAboveKeyboard(item: HTMLElement) {
  const viewport = window.visualViewport
  const page = document.documentElement
  const section = item.closest('section')
  const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  let room = 0
  const scrollBy = (top: number) => {
    const missing = Math.ceil(top - (page.scrollHeight - page.clientHeight - window.scrollY))
    if (section && missing > 0) {
      if (!room) room = Number.parseFloat(getComputedStyle(section).paddingBottom) || 0
      room += missing
      section.style.paddingBottom = `${room}px`
    }
    window.scrollBy({ top, behavior: smooth ? 'smooth' : 'auto' })
  }

  const { top, bottom } = item.getBoundingClientRect()
  const viewTop = viewport?.offsetTop ?? 0
  const viewHeight =
    Math.min(viewport?.height ?? page.clientHeight, page.clientHeight * VISIBLE_RATIO) - GAP
  const header = Number.parseFloat(getComputedStyle(item).scrollMarginTop) || 0
  const below = bottom - viewTop - viewHeight
  const above = viewTop + header - top
  if (below > 0) scrollBy(below)
  // 위로 가려져 있으면 입력칸이 다시 가리지 않는 만큼만 내린다
  else if (above > 0) scrollBy(-Math.min(above, -below))

  let timer: number | undefined
  const stopWaiting = () => {
    window.clearTimeout(timer)
    viewport?.removeEventListener('resize', wait)
  }
  const correct = () => {
    stopWaiting()
    if (!viewport) return
    const hidden = item.getBoundingClientRect().bottom - viewport.offsetTop - viewport.height
    if (hidden > 0) scrollBy(hidden + GAP)
  }
  const wait = () => {
    window.clearTimeout(timer)
    timer = window.setTimeout(correct, SETTLED_MS)
  }
  viewport?.addEventListener('resize', wait)
  return () => {
    stopWaiting()
    if (section) section.style.paddingBottom = ''
  }
}
