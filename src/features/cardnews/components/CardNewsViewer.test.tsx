import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { devAiCardNews } from '../fixtures/cardNews'
import { CardNewsViewer } from './CardNewsViewer'

function setup(saved = false) {
  const handlers = {
    onClose: vi.fn(),
    onToggleSave: vi.fn(),
    onOpenArchive: vi.fn(),
    onViewModeChange: vi.fn(),
  }
  const utils = renderWithProviders(
    <CardNewsViewer idea={{ ...devAiCardNews, saved }} {...handlers} />,
  )
  const progress = () => screen.getByRole('progressbar').getAttribute('aria-valuenow')
  return { ...utils, ...handlers, progress }
}

describe('CardNewsViewer', () => {
  it('첫 장은 다음 버튼만, 넘기면 이전 버튼과 안내 문구가 보인다', async () => {
    const { user, progress } = setup()
    expect(screen.queryByRole('button', { name: '이전' })).not.toBeInTheDocument()
    expect(progress()).toBe('1')

    await user.click(screen.getByRole('button', { name: '다음' }))

    expect(progress()).toBe('2')
    expect(screen.getByRole('button', { name: '이전' })).toBeInTheDocument()
    expect(screen.getByText('출처: GITHUB 트렌딩 12.01 수집')).toBeInTheDocument()
  })

  it('마지막 장에서 저장하면 토스트가 뜬다', async () => {
    const { user, onToggleSave } = setup()
    for (let i = 0; i < 3; i += 1) {
      await user.click(screen.getByRole('button', { name: '다음' }))
    }

    // 헤더 북마크와 이름이 같아서 아래 버튼(마지막)을 누른다
    await user.click(screen.getAllByRole('button', { name: '보관함에 저장' }).at(-1)!)

    expect(onToggleSave).toHaveBeenCalledWith(true)
    expect(await screen.findByText('보관함에 저장했어요')).toBeInTheDocument()
  })

  it('이미 저장했으면 마지막 장 버튼이 보관함에서 보기이고 누르면 보관함으로 간다', async () => {
    const { user, onOpenArchive } = setup(true)
    for (let i = 0; i < 3; i += 1) {
      await user.click(screen.getByRole('button', { name: '다음' }))
    }

    await user.click(screen.getByRole('button', { name: '보관함에서 보기' }))

    expect(onOpenArchive).toHaveBeenCalledOnce()
  })

  it('헤더의 닫기·저장 버튼이 동작한다', async () => {
    const { user, onClose, onToggleSave } = setup()

    await user.click(screen.getByRole('button', { name: '닫기' }))
    await user.click(screen.getByRole('button', { name: '보관함에 저장' }))

    expect(onClose).toHaveBeenCalledOnce()
    expect(onToggleSave).toHaveBeenCalledWith(true)
  })

  it('저장된 상태에서 헤더 북마크를 누르면 해제하고 토스트로 알린다', async () => {
    const { user, onToggleSave } = setup(true)

    await user.click(screen.getByRole('button', { name: '보관함에서 빼기' }))

    expect(onToggleSave).toHaveBeenCalledWith(false)
    expect(await screen.findByText('보관함에서 삭제했어요')).toBeInTheDocument()
  })

  it('헤더에서 펼쳐보기를 누르면 보기 방식을 바꾼다', async () => {
    const { user, onViewModeChange } = setup()
    expect(screen.getByRole('radio', { name: '넘겨보기' })).toHaveAttribute('aria-checked', 'true')

    await user.click(screen.getByRole('radio', { name: '펼쳐보기' }))

    expect(onViewModeChange).toHaveBeenCalledWith('spread')
  })
})
