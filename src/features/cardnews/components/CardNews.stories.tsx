import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import {
  allCardNews,
  devAiCardNews,
  entertainmentCardNews,
  foodCardNews,
  sportsCardNews,
} from '../fixtures/cardNews'
import type { CardNews } from '../model'
import { CardNewsSlide, cardNewsSlides } from './CardNewsSlide'
import { CardNewsThumbnail } from './CardNewsThumbnail'

const meta = {
  title: 'features/cardnews/CardNews',
  component: CardNewsThumbnail,
  parameters: { layout: 'fullscreen' },
  args: { data: devAiCardNews, href: '#', saved: false, onToggleSave: fn() },
} satisfies Meta<typeof CardNewsThumbnail>

export default meta
type Story = StoryObj<typeof meta>

/** 피그마 카드뉴스 종류 한 줄 — 썸네일(원본·0.8) + 상세 1~4장 */
function Row({ data }: { data: CardNews }) {
  return (
    <div className="flex items-start gap-20 p-10">
      <CardNewsThumbnail
        data={data}
        href="#"
        saved={data.category === 'dev-ai'}
        onToggleSave={fn()}
      />
      <CardNewsThumbnail data={data} href="#" saved={false} onToggleSave={fn()} size="small" />
      <div className="flex items-start gap-20">
        {cardNewsSlides.map((kind) => (
          <CardNewsSlide key={kind} data={data} kind={kind} />
        ))}
      </div>
    </div>
  )
}

export const Thumbnail: Story = {}
export const ThumbnailSmall: Story = { args: { size: 'small' } }

export const DevAi: Story = { render: () => <Row data={devAiCardNews} /> }
export const Food: Story = { render: () => <Row data={foodCardNews} /> }
export const Entertainment: Story = { render: () => <Row data={entertainmentCardNews} /> }
export const Sports: Story = { render: () => <Row data={sportsCardNews} /> }

/** 홈 목록처럼 썸네일만 */
export const AllThumbnails: Story = {
  render: () => (
    <div className="flex gap-4 p-10">
      {allCardNews.map((data) => (
        <CardNewsThumbnail key={data.id} data={data} href="#" saved={false} onToggleSave={fn()} />
      ))}
    </div>
  ),
}
