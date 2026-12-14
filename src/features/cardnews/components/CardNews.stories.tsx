import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { Category } from '@/shared/lib/category'
import {
  devAiCardNews,
  entertainmentCardNews,
  foodCardNews,
  sportsCardNews,
} from '../fixtures/cardNews'
import devAiCover from '../fixtures/dev-ai-cover.webp'
import entertainmentCover from '../fixtures/entertainment-cover.webp'
import sportsCover from '../fixtures/sports-cover.webp'
import type { CardNews } from '../model'
import { CardNewsSlide, cardNewsSlides } from './CardNewsSlide'
import { CardNewsThumbnail } from './CardNewsThumbnail'

/**
 * Controls의 값은 카드뉴스 데이터(CardNews) 필드를 한 칸씩 펼쳐 둔 것이다.
 * 템플릿(카테고리)을 바꾸거나 문구를 고치면 썸네일과 상세 4장이 한꺼번에 바뀐다.
 * 문구 안의 **글자** 는 테마 강조(라임·보라·밑줄·빨강), \n 은 줄바꿈이다.
 */
interface TemplateArgs {
  category: Category
  saved: boolean
  coverImage: keyof typeof coverImages
  keyword: string
  hook: string
  title: string
  ideaName: string
  whyNowMetricLabel: string
  whyNowValue: string
  whyNowSource: string
  whyNowDescription: string
  whyNowConclusion: string
  reactionsHeadline: string
  reactionsPosts: CardNews['reactions']['posts']
  actionPlanTitle: string
  actionPlanTarget: string
  actionPlanSteps: CardNews['actionPlan']['steps']
  actionPlanEstimate: string
  onToggleSave: () => void
}

const coverImages = {
  없음: undefined,
  '개발·AI 예시': devAiCover,
  '연예 예시': entertainmentCover,
  '스포츠 예시': sportsCover,
}

const exampleCover: Record<Category, keyof typeof coverImages> = {
  'dev-ai': '개발·AI 예시',
  food: '없음',
  entertainment: '연예 예시',
  sports: '스포츠 예시',
}

function toArgs(data: CardNews): Omit<TemplateArgs, 'saved' | 'onToggleSave'> {
  return {
    category: data.category,
    coverImage: exampleCover[data.category],
    keyword: data.keyword,
    hook: data.hook,
    title: data.title,
    ideaName: data.ideaName,
    whyNowMetricLabel: data.whyNow.metricLabel,
    whyNowValue: data.whyNow.value,
    whyNowSource: data.whyNow.source,
    whyNowDescription: data.whyNow.description,
    whyNowConclusion: data.whyNow.conclusion,
    reactionsHeadline: data.reactions.headline,
    reactionsPosts: data.reactions.posts,
    actionPlanTitle: data.actionPlan.title,
    actionPlanTarget: data.actionPlan.target,
    actionPlanSteps: data.actionPlan.steps,
    actionPlanEstimate: data.actionPlan.estimate,
  }
}

function toCardNews(args: TemplateArgs): CardNews {
  return {
    id: 'storybook',
    category: args.category,
    keyword: args.keyword,
    hook: args.hook,
    title: args.title,
    ideaName: args.ideaName,
    coverImage: coverImages[args.coverImage],
    whyNow: {
      metricLabel: args.whyNowMetricLabel,
      value: args.whyNowValue,
      source: args.whyNowSource,
      description: args.whyNowDescription,
      conclusion: args.whyNowConclusion,
    },
    reactions: { headline: args.reactionsHeadline, posts: args.reactionsPosts },
    actionPlan: {
      title: args.actionPlanTitle,
      target: args.actionPlanTarget,
      steps: args.actionPlanSteps,
      estimate: args.actionPlanEstimate,
    },
  }
}

const group = (category: string, description?: string) => ({
  table: { category },
  ...(description ? { description } : {}),
})

const meta = {
  title: 'features/cardnews/카드뉴스 템플릿',
  parameters: { layout: 'fullscreen' },
  args: { ...toArgs(devAiCardNews), saved: false, onToggleSave: fn() },
  argTypes: {
    category: {
      name: '템플릿(카테고리)',
      control: 'inline-radio',
      options: ['dev-ai', 'food', 'entertainment', 'sports'],
      labels: { 'dev-ai': '개발·AI', food: '음식', entertainment: '연예·쇼핑', sports: '스포츠' },
      ...group('1. 템플릿', '카테고리마다 레이아웃·글꼴·색이 다른 템플릿을 쓴다'),
    },
    saved: { name: '저장됨', ...group('1. 템플릿') },
    coverImage: {
      name: '표지 이미지',
      control: 'select',
      options: Object.keys(coverImages),
      ...group('2. 표지', '음식 템플릿은 이미지 없이 그린다'),
    },
    keyword: { name: '키워드', ...group('2. 표지') },
    hook: { name: '제목 위 한 줄', ...group('2. 표지') },
    title: { name: '제목', control: 'text', ...group('2. 표지', '**강조**, \\n 줄바꿈') },
    ideaName: { name: '아이디어 이름', ...group('2. 표지', '💡 뒤에 붙는다') },
    whyNowMetricLabel: { name: '지표 이름', ...group('3. 왜 지금 뜰까') },
    whyNowValue: { name: '지표 값', ...group('3. 왜 지금 뜰까', '예: +2,300, +410%') },
    whyNowSource: { name: '수집 출처', ...group('3. 왜 지금 뜰까') },
    whyNowDescription: {
      name: '설명',
      control: 'text',
      ...group('3. 왜 지금 뜰까', '**강조**, \\n 줄바꿈'),
    },
    whyNowConclusion: { name: '결론', ...group('3. 왜 지금 뜰까', '= 뒤에 붙는다') },
    reactionsHeadline: { name: '대표 반응', ...group('4. 사람들 반응', '**강조**') },
    reactionsPosts: { name: '게시글 목록', control: 'object', ...group('4. 사람들 반응') },
    actionPlanTitle: { name: '제목', ...group('5. 이렇게 만들어보세요', '**강조**') },
    actionPlanTarget: { name: '대상', ...group('5. 이렇게 만들어보세요', '🎯 뒤에 붙는다') },
    actionPlanSteps: { name: '단계', control: 'object', ...group('5. 이렇게 만들어보세요') },
    actionPlanEstimate: { name: '예상 기간', ...group('5. 이렇게 만들어보세요', '⏱️ 뒤에 붙는다') },
    onToggleSave: { table: { disable: true } },
  },
  render: (args) => {
    const data = toCardNews(args)
    return (
      <div className="flex items-start gap-10 p-10">
        <div className="flex flex-col items-center gap-4">
          <p className="text-body-3 text-fg-tertiary">썸네일 320×400</p>
          <CardNewsThumbnail
            data={data}
            href="#"
            saved={args.saved}
            onToggleSave={args.onToggleSave}
          />
          <p className="text-body-3 text-fg-tertiary">0.8배 256×320</p>
          <CardNewsThumbnail
            data={data}
            href="#"
            saved={args.saved}
            onToggleSave={args.onToggleSave}
            size="small"
          />
          <p className="text-body-3 text-fg-tertiary">보관함 167.5×209.4 (저장 버튼 없음)</p>
          <CardNewsThumbnail data={data} href="#" size="archive" />
        </div>
        <div className="flex flex-col gap-4">
          <p className="text-body-3 text-fg-tertiary">상세 4장 393×491</p>
          <div className="flex gap-6">
            {cardNewsSlides.map((kind) => (
              <CardNewsSlide key={kind} data={data} kind={kind} />
            ))}
          </div>
        </div>
      </div>
    )
  },
} satisfies Meta<TemplateArgs>

export default meta
type Story = StoryObj<typeof meta>

/** Controls에서 템플릿과 문구를 바꿔 보세요. 예시 문구는 아래 카테고리별 스토리에 있다. */
export const Playground: Story = { name: '직접 바꿔 보기' }

export const DevAi: Story = { name: '개발·AI (피그마 예시)', args: toArgs(devAiCardNews) }
export const Food: Story = { name: '음식 (피그마 예시)', args: toArgs(foodCardNews) }
export const Entertainment: Story = {
  name: '연예·쇼핑 (피그마 예시)',
  args: toArgs(entertainmentCardNews),
}
export const Sports: Story = { name: '스포츠 (피그마 예시)', args: toArgs(sportsCardNews) }

/** 문구가 길어질 때 어떻게 보이는지 확인용 */
export const LongText: Story = {
  name: '긴 문구',
  args: {
    title: '아주 긴 제목이 들어오면,\n**어디까지 보이는지 확인하기**',
    reactionsPosts: [
      {
        text: '게시글 제목이 한 줄을 넘어갈 정도로 아주 길게 들어오는 경우를 확인합니다',
        source: '커뮤니티',
        date: '12.01',
        url: 'https://example.com/long',
      },
    ],
  },
}
