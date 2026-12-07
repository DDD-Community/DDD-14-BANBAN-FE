import { useEffect, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { KeywordRanking } from './KeywordRanking'

const pool = [
  'AI 안경',
  'GTA 6',
  '오픈소스 LLM',
  '숏폼 커머스',
  'AI 에이전트',
  '두쫀쿠',
  '러닝크루',
  '연말시상식',
]

function shuffle<T>(items: T[]) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

interface StoryArgs {
  keywords: string[]
  live: boolean
  intervalMs: number
  newKeywords: boolean
}

const meta = {
  title: 'features/home/KeywordRanking',
  args: { keywords: pool.slice(0, 5), live: true, intervalMs: 2000, newKeywords: true },
  argTypes: {
    keywords: {
      name: '키워드 (1위부터)',
      control: 'object',
      description: '순서를 바꾸면 줄이 새 자리로 움직인다',
    },
    live: { name: '실시간 갱신', description: '켜면 일정 간격으로 순위를 섞는다' },
    intervalMs: {
      name: '갱신 간격(ms)',
      control: { type: 'range', min: 600, max: 5000, step: 200 },
    },
    newKeywords: {
      name: '새 키워드 진입',
      description: '켜면 순위 밖 키워드가 들어오고 나가기도 한다',
    },
  },
  decorators: [
    (Story) => (
      <div className="w-[361px]">
        <Story />
      </div>
    ),
  ],
  render: function Render({ keywords, live, intervalMs, newKeywords }) {
    const [current, setCurrent] = useState(keywords)
    const [synced, setSynced] = useState(keywords)
    if (synced !== keywords) {
      setSynced(keywords)
      setCurrent(keywords)
    }

    useEffect(() => {
      if (!live) return
      const timer = window.setInterval(() => {
        setCurrent((prev) => {
          const candidates = newKeywords ? pool : prev
          return shuffle(candidates).slice(0, prev.length)
        })
      }, intervalMs)
      return () => window.clearInterval(timer)
    }, [live, intervalMs, newKeywords])

    return (
      <div className="flex flex-col gap-4">
        <KeywordRanking keywords={current} />
        <button
          type="button"
          className="self-start rounded-md border border-gray-300 px-3 py-2 text-body-2"
          onClick={() => setCurrent((prev) => shuffle(prev))}
        >
          지금 한 번 섞기
        </button>
      </div>
    )
  },
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

/** 실시간으로 순위가 바뀌는 모습. Controls에서 간격·새 키워드 진입을 바꿔 보세요. */
export const Live: Story = { name: '실시간 순위 변동' }

/** 피그마 KeywordRow 1~5위 그대로(움직이지 않음) */
export const Static: Story = { name: '정지 (피그마 비교)', args: { live: false } }
