import type { Meta, StoryObj } from '@storybook/react-vite'
import { KeywordRow } from './KeywordRow'

const meta = {
  title: 'features/home/KeywordRow',
  component: KeywordRow,
  args: { rank: 1, keyword: 'AI 안경' },
  decorators: [
    (Story) => (
      <ol className="w-[361px]">
        <Story />
      </ol>
    ),
  ],
} satisfies Meta<typeof KeywordRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: '직접 바꿔 보기' }

/** 피그마 KeywordRow 1~5위 */
export const Ranking: Story = {
  name: '1~5위 (피그마 비교)',
  render: () => (
    <>
      {['AI 안경', 'GTA 6', '오픈소스 LLM', '숏폼 커머스', 'AI 에이전트'].map((keyword, index) => (
        <KeywordRow key={keyword} rank={index + 1} keyword={keyword} />
      ))}
    </>
  ),
}

export const LongKeyword: Story = {
  name: '긴 키워드 (말줄임)',
  args: { keyword: '아주 긴 키워드가 들어오면 한 줄에서 말줄임표로 잘린다 아주 긴 키워드' },
}
