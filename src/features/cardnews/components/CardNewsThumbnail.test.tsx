import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { allCardNews, devAiCardNews } from '../fixtures/cardNews'
import { CardNewsThumbnail } from './CardNewsThumbnail'

describe('CardNewsThumbnail', () => {
  it.each(allCardNews)(
    '$category 썸네일에서 상세로 가는 링크와 저장 버튼을 제공한다',
    async (data) => {
      const onToggleSave = vi.fn()
      const { user } = renderWithProviders(
        <CardNewsThumbnail
          data={data}
          href={`/ideas/${data.id}`}
          saved={false}
          onToggleSave={onToggleSave}
        />,
      )

      expect(screen.getByRole('link', { name: new RegExp(data.ideaName) })).toHaveAttribute(
        'href',
        `/ideas/${data.id}`,
      )
      await user.click(screen.getByRole('button', { name: '보관함에 저장' }))
      expect(onToggleSave).toHaveBeenCalledOnce()
    },
  )

  it('onToggleSave가 없으면 저장 버튼 없이 링크만 그린다(보관함)', () => {
    renderWithProviders(<CardNewsThumbnail data={devAiCardNews} href="/" size="archive" />)

    expect(screen.getByRole('link', { name: /MCP 서버 비교 보드/ })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByRole('article')).toHaveStyle({ width: '167.5px' })
  })

  it('저장한 카드는 눌린 상태로 표시한다', () => {
    renderWithProviders(
      <CardNewsThumbnail data={devAiCardNews} href="/" saved onToggleSave={vi.fn()} />,
    )

    expect(screen.getByRole('button', { name: '보관함에서 빼기' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('작은 크기는 0.8배(256×320)로 그린다', () => {
    renderWithProviders(
      <CardNewsThumbnail
        data={devAiCardNews}
        href="/"
        saved={false}
        onToggleSave={vi.fn()}
        size="small"
      />,
    )

    expect(screen.getByRole('article')).toHaveStyle({ width: '256px', height: '320px' })
  })
})
