import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { Idea } from '@/features/idea'
import { exampleIdeas } from '@/shared/mocks/example-ideas'
import { IdeaBody } from './IdeaBody'

const examples: Idea[] = exampleIdeas().map(({ date, rank, content, sources }) => ({
  id: `${date}-${rank}`,
  date,
  keyword: content.keyword,
  name: content.idea_name,
  description: content.description,
  solution: content.solution,
  hook: content.hook,
  happening: content.happening,
  pain: content.pain,
  features: content.features,
  sources: sources.map(({ title, url, press }) => ({ title, url, press: press ?? '', date })),
}))
const pick = (match: (idea: Idea) => boolean) => examples.find(match) ?? examples[0]!

const meta = {
  title: 'features/detail/IdeaBody',
  component: IdeaBody,
  args: { idea: examples[0]!, onOpenSources: fn() },
  argTypes: { idea: { control: false } },
  decorators: [
    (Story) => (
      <div className="w-[393px] bg-white">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof IdeaBody>

export default meta
type Story = StoryObj<typeof meta>

/** 확정 디자인 '상세'와 비교 */
export const Default: Story = { name: '상세 본문 (피그마 비교)' }

/** 기획서 글자 수 한도를 꽉 채운 글 */
export const LongText: Story = {
  name: '가장 긴 글',
  args: { idea: pick(({ name }) => name.length === 14) },
}

/** 참고한 글이 없으면 그 줄을 숨긴다 */
export const WithoutSources: Story = {
  name: '참고한 글 없음',
  args: { idea: pick(({ sources }) => sources.length === 0) },
}
