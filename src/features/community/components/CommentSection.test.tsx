import { screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as account from '@/features/account/public'
import { ApiError } from '@/shared/api/client'
import { renderWithProviders } from '@/shared/test/render'
import { CommentSection } from './CommentSection'

/** 예시 서버(shared/mocks)에서 rank마다 댓글이 다르다: 1 시안 그대로 3개, 2 여러 쪽, 3 없음 */
const designed = '4-2026-12-27-1'
const many = '2-2026-12-27-2'
const empty = '17-2026-12-27-3'

/** 댓글 끝이 보일 만큼 스크롤한 것처럼 알린다 */
let reachEnd = () => {}
const scrollIntoView = vi.fn()

beforeEach(() => {
  sessionStorage.clear()
  // 서버 대신 예시 서버가 답한다
  vi.stubEnv('VITE_ACCOUNT_DEMO', 'true')
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      watching = false
      constructor(callback: IntersectionObserverCallback) {
        reachEnd = () => {
          if (this.watching)
            callback([{ isIntersecting: true } as IntersectionObserverEntry], this as never)
        }
      }
      observe() {
        this.watching = true
      }
      disconnect() {
        this.watching = false
      }
    },
  )
  // jsdom에 없는 함수
  Element.prototype.scrollIntoView = scrollIntoView.mockReset()
  return () => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  }
})

function setup(ideaId = designed, focusCommentId?: string) {
  const onNotify = vi.fn()
  const utils = renderWithProviders(
    <CommentSection ideaId={ideaId} focusCommentId={focusCommentId} onNotify={onNotify} />,
  )
  const commentOf = (nickname: string) =>
    screen.findByRole('article', { name: `${nickname}님의 댓글` })
  const openMenu = async (nickname: string) => {
    await utils.user.click(
      within(await commentOf(nickname)).getByRole('button', { name: `${nickname}님 댓글 메뉴` }),
    )
    return screen.findByRole('dialog', { name: '댓글 메뉴' })
  }
  return { ...utils, onNotify, commentOf, openMenu }
}

describe('댓글 보기', () => {
  it('댓글 수와 댓글을 보여 주고, 답글은 접었다 펼 수 있다', async () => {
    const { user } = setup()

    expect(await screen.findByText('댓글 3개')).toBeInTheDocument()
    // 접힌 답글은 높이만 0이라, 누르거나 읽을 수 없게 막혀 있는지 본다
    const folded = () =>
      screen.getByText('동네별로 나눠서 보면 편할 것 같아요.').closest('[inert]') !== null
    expect(folded()).toBe(true)

    await user.click(screen.getAllByRole('button', { name: '답글 1개 더보기' })[1]!)
    expect(folded()).toBe(false)

    await user.click(screen.getByRole('button', { name: '답글 접기' }))
    expect(folded()).toBe(true)
  })

  it('댓글이 없으면 첫 댓글을 남기도록 안내한다', async () => {
    setup(empty)

    expect(await screen.findByText('가장 먼저 댓글을 남겨보세요')).toBeInTheDocument()
    expect(screen.getByText('댓글 0개')).toBeInTheDocument()
  })

  it('끝까지 내리면 다음 댓글을 이어서 받는다', async () => {
    setup(many)
    expect(await screen.findByText('댓글 23개')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(10)

    reachEnd()

    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(20))
  })

  it('다음 댓글을 못 받으면 멈추고, 다시 시도하면 이어서 받는다', async () => {
    const { user } = setup(many)
    await screen.findByText('댓글 23개')
    const request = vi.spyOn(account, 'contentRequest').mockRejectedValue(new ApiError(503))

    reachEnd()
    expect(await screen.findByText('댓글을 더 불러오지 못했어요')).toBeInTheDocument()
    // 끝이 계속 보여도 혼자 다시 요청하지 않는다
    reachEnd()
    expect(request).toHaveBeenCalledOnce()

    request.mockRestore()
    await user.click(screen.getByRole('button', { name: '다시 시도' }))
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(20))
    expect(screen.queryByText('댓글을 더 불러오지 못했어요')).not.toBeInTheDocument()
  })

  it('불러오지 못하면 다시 시도할 수 있다', async () => {
    const request = vi.spyOn(account, 'contentRequest').mockRejectedValue(new ApiError(503))
    const { user } = setup()
    expect(await screen.findByText('댓글을 불러오지 못했어요')).toBeInTheDocument()

    request.mockRestore()
    await user.click(screen.getByRole('button', { name: '다시 시도' }))
    expect(await screen.findByText('댓글 3개')).toBeInTheDocument()
  })
})

describe('댓글 쓰기', () => {
  it('쓴 댓글이 맨 위에 올라가고 댓글 수가 늘어난다', async () => {
    const { user, onNotify } = setup()
    await screen.findByText('댓글 3개')

    const field = screen.getByRole('textbox', { name: '댓글 쓰기' })
    await user.type(field, '  바로 만들어 보고 싶어요  ')
    await user.click(screen.getByRole('button', { name: '댓글 등록' }))

    expect(await screen.findByText('댓글 4개')).toBeInTheDocument()
    expect(screen.getAllByRole('article')[0]).toHaveTextContent('바로 만들어 보고 싶어요')
    expect(field).toHaveValue('')
    expect(onNotify).toHaveBeenCalledWith('댓글을 등록했어요')
  })

  it('빈 댓글은 등록하지 않고, 200자까지만 쓸 수 있다', async () => {
    const { user, onNotify } = setup()
    await screen.findByText('댓글 3개')
    const field = screen.getByRole('textbox', { name: '댓글 쓰기' })

    await user.type(field, '   ')
    await user.click(screen.getByRole('button', { name: '댓글 등록' }))
    expect(onNotify).not.toHaveBeenCalled()

    await user.clear(field)
    await user.click(field)
    await user.paste('가'.repeat(230))
    expect(field).toHaveValue('가'.repeat(200))
  })

  it('등록에 실패하면 쓴 글을 남겨 두고 알린다', async () => {
    const { user, onNotify } = setup()
    await screen.findByText('댓글 3개')
    vi.spyOn(account, 'contentRequest').mockRejectedValue(new ApiError(500))
    const field = screen.getByRole('textbox', { name: '댓글 쓰기' })

    await user.type(field, '남아 있어야 해요')
    await user.click(screen.getByRole('button', { name: '댓글 등록' }))

    await waitFor(() => expect(onNotify).toHaveBeenCalledWith('댓글을 등록하지 못했어요', true))
    expect(field).toHaveValue('남아 있어야 해요')
  })

  it('답글달기를 누르면 입력칸이 열리고, 쓴 답글은 펼친 채로 보인다', async () => {
    const { user, commentOf } = setup()

    await user.click(
      within(await commentOf('바쁜 다람쥐')).getByRole('button', { name: '답글달기' }),
    )
    expect(screen.getByRole('textbox', { name: '답글 쓰기' })).toHaveFocus()
    // 다른 댓글을 누르면 입력칸이 그쪽으로 옮겨 간다
    await user.click(within(await commentOf('졸린 수달')).getByRole('button', { name: '답글달기' }))
    const field = screen.getByRole('textbox', { name: '답글 쓰기' })

    await user.type(field, '저도 쓰고 싶어요')
    await user.click(screen.getByRole('button', { name: '답글 등록' }))

    expect(await screen.findByText('저도 쓰고 싶어요')).toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: '답글 쓰기' })).not.toBeInTheDocument()
    // 답글은 댓글 수에 세지 않고, 답글에는 다시 답글을 달 수 없다
    expect(screen.getByText('댓글 3개')).toBeInTheDocument()
    expect(
      within(screen.getByRole('article', { name: '멋쟁이 강아지님의 답글' })).queryByRole(
        'button',
        {
          name: '답글달기',
        },
      ),
    ).not.toBeInTheDocument()
  })
})

describe('하트', () => {
  it('누르면 하나 늘고 다시 누르면 줄어든다', async () => {
    const { user, commentOf } = setup()
    const comment = within(await commentOf('졸린 수달'))

    await user.click(comment.getByRole('button', { name: '하트 12개' }))
    expect(await comment.findByRole('button', { name: '하트 13개', pressed: true })).toBeVisible()

    await user.click(comment.getByRole('button', { name: '하트 13개' }))
    expect(await comment.findByRole('button', { name: '하트 12개', pressed: false })).toBeVisible()
  })

  it('실패하면 되돌리고 알린다', async () => {
    const { user, commentOf, onNotify } = setup()
    const comment = within(await commentOf('졸린 수달'))
    vi.spyOn(account, 'contentRequest').mockRejectedValue(new ApiError(500))

    await user.click(comment.getByRole('button', { name: '하트 12개' }))

    await waitFor(() => expect(onNotify).toHaveBeenCalledOnce())
    expect(comment.getByRole('button', { name: '하트 12개', pressed: false })).toBeVisible()
  })
})

describe('신고·차단·삭제', () => {
  it('이유를 하나 골라야 신고할 수 있다', async () => {
    const { user, openMenu, onNotify } = setup()
    await user.click(within(await openMenu('졸린 수달')).getByRole('button', { name: '신고하기' }))

    const sheet = await screen.findByRole('dialog', {
      name: '사용자를 신고하는 이유를 선택해주세요',
    })
    const submit = within(sheet).getByRole('button', { name: '신고하기' })
    expect(submit).toBeDisabled()

    await user.click(within(sheet).getByRole('radio', { name: '광고나 도배예요' }))
    await user.click(within(sheet).getByRole('radio', { name: '다른 이유예요' }))
    expect(within(sheet).getAllByRole('radio', { checked: true })).toHaveLength(1)
    await user.click(submit)

    await waitFor(() => expect(onNotify).toHaveBeenCalledWith('신고를 정상적으로 접수했어요'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    // 같은 댓글을 다시 눌러도 이유 고르기가 아니라 처음 메뉴가 열린다
    const menu = await openMenu('졸린 수달')
    expect(within(menu).getByRole('button', { name: '졸린 수달님 차단하기' })).toBeInTheDocument()
  })

  it('차단하면 그 사람의 댓글과 답글이 바로 사라진다', async () => {
    const { user, openMenu, onNotify } = setup()
    await user.click(
      within(await openMenu('느긋한 고래')).getByRole('button', { name: '느긋한 고래님 차단하기' }),
    )
    const confirm = await screen.findByRole('dialog', { name: '느긋한 고래님을 차단할까요?' })
    expect(confirm).toHaveAccessibleDescription(/차단은 다시 해제할 수 없어요/)

    await user.click(within(confirm).getByRole('button', { name: '차단하기' }))

    await waitFor(() => expect(onNotify).toHaveBeenCalledWith('차단을 완료했어요'))
    expect(screen.getByText('댓글 2개')).toBeInTheDocument()
    expect(screen.queryByText('느긋한 고래')).not.toBeInTheDocument()
  })

  it('내 댓글에는 삭제하기만 있고, 확인을 눌러야 지워진다', async () => {
    const { user, openMenu, onNotify } = setup()
    await screen.findByText('댓글 3개')
    await user.type(screen.getByRole('textbox', { name: '댓글 쓰기' }), '지울 댓글')
    await user.click(screen.getByRole('button', { name: '댓글 등록' }))
    await screen.findByText('지울 댓글')

    const menu = await openMenu('멋쟁이 강아지')
    expect(within(menu).queryByRole('button', { name: '신고하기' })).not.toBeInTheDocument()
    await user.click(within(menu).getByRole('button', { name: '삭제하기' }))
    const confirm = await screen.findByRole('dialog', { name: '작성한 댓글을 삭제하시겠어요?' })
    await user.click(within(confirm).getByRole('button', { name: '확인' }))

    await waitFor(() => expect(onNotify).toHaveBeenLastCalledWith('댓글을 삭제했어요'))
    expect(screen.queryByText('지울 댓글')).not.toBeInTheDocument()
    expect(screen.getByText('댓글 3개')).toBeInTheDocument()
  })
})

describe('알림에서 들어왔을 때', () => {
  it('답글을 펼친 채로 그 자리로 이동한다', async () => {
    setup(designed, `${designed}:3:1`)

    expect(await screen.findByText('동네별로 나눠서 보면 편할 것 같아요.')).toBeInTheDocument()
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'center' })
  })

  it('다음 쪽에 있는 댓글도 받아서 찾아간다', async () => {
    setup(many, `${many}:21`)

    expect(await screen.findByText('이런 서비스 있으면 써 볼래요. 21')).toBeInTheDocument()
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledWith({ block: 'center' }))
  })

  it('지워진 글이면 댓글이 시작하는 곳을 보여 준다', async () => {
    setup(designed, 'deleted')

    await screen.findByText('댓글 3개')
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledWith())
  })
})
