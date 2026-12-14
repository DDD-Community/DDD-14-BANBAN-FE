import type { Meta, StoryObj } from '@storybook/react-vite'
import { KeywordSection, KeywordSectionSkeleton } from './KeywordSection'

const meta = {
  title: 'features/home/KeywordSection',
  component: KeywordSection,
  args: {
    // 한국 시간 12/13 7:30
    aggregatedAt: '2026-12-12T22:30:00Z',
    rankings: [
      {
        field: '게임',
        keywords: ['AI 안경', 'GTA 6', '오픈소스 LLM', '숏폼 커머스', 'AI 에이전트'],
      },
      { field: '쇼핑/패션', keywords: ['숏폼 커머스', '빈티지 니트', '무신사 세일'] },
      { field: '스포츠', keywords: ['러닝크루', '하이록스', '피클볼', '야구 FA', '클라이밍'] },
      { field: '연예', keywords: ['연말시상식', '팝업스토어'] },
      {
        field: '음식',
        keywords: ['두쫀쿠', '말차 디저트', '마라 떡볶이', '편의점 신상', '저당 간식'],
      },
    ],
  },
  argTypes: {
    rankings: { name: '분야별 순위', control: 'object' },
    aggregatedAt: { name: '집계 시각(ISO)', control: 'text' },
  },
  decorators: [
    (Story) => (
      <div className="w-[353px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof KeywordSection>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: '분야 탭 (피그마 비교)' }

export const Loading: Story = { name: '불러오는 중', render: () => <KeywordSectionSkeleton /> }
