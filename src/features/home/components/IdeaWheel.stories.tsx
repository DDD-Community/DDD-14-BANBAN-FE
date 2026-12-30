import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { IdeaSummary } from '@/features/idea'
import { exampleIdeas } from '@/shared/mocks/example-ideas'
import { IdeaWheel } from './IdeaWheel'

const ideas: IdeaSummary[] = exampleIdeas().map(({ date, rank, content }) => ({
  id: `${date}-${rank}`,
  date,
  keyword: content.keyword,
  name: content.idea_name,
  description: content.description,
  solution: content.solution,
}))

/** 위아래로 끌거나, 아이디어를 누르거나, 빈 곳을 눌러 고른다. 화살표 키도 된다. */
const meta = {
  title: 'features/home/IdeaWheel',
  component: IdeaWheel,
  args: { ideas, initialIndex: 0, onIndexChange: fn(), onSettle: fn() },
  argTypes: { ideas: { control: false } },
  decorators: [
    (Story) => (
      // 피그마 홈에서 휠이 차지하는 크기
      <div className="flex h-[480px] w-[393px] flex-col bg-white">
        <Story />
      </div>
    ),
  ],
  render: (args) => <IdeaWheel {...args} key={args.initialIndex} className="flex-1" />,
} satisfies Meta<typeof IdeaWheel>

export default meta
type Story = StoryObj<typeof meta>

/** 최신 아이디어 위에는 날짜만 있다 */
export const Default: Story = { name: '처음 (최신 아이디어)' }

/** 홈을 처음 열 때. 살짝 돌아와 멈춰서 돌려 고르는 휠이라는 걸 보여 준다 */
export const SpinIn: Story = { name: '처음 열 때 돌아와 멈춤', args: { spinIn: true } }

/** 지난 날짜로 넘어가면 날짜 칸이 사이에 끼어 있다 */
export const PreviousDay: Story = { name: '1일 전으로 넘어갈 때', args: { initialIndex: 4 } }

/** 이름이 길면(최대 14자) 한 줄에 들어가게 글자가 작아진다 */
export const LongName: Story = {
  name: '긴 이름',
  args: { initialIndex: ideas.findIndex(({ name }) => name.length === 14) },
}

/** 마지막에서 멈춘다(반복 없음) */
export const Last: Story = { name: '마지막', args: { initialIndex: ideas.length - 1 } }
