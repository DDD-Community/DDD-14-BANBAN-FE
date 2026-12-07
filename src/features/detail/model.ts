import type { IconName } from '@/shared/ui/icon/Icon'
import type { Category } from '@/shared/lib/category'
import type { Post } from './components/PostList'
import type { Source } from './components/SourceChip'
import type { Step } from './components/StepList'

/**
 * 상세 화면(펼쳐보기)에 필요한 데이터 모양.
 * TODO(API 연결): 백엔드 명세가 나오면 orval 생성 타입으로 바꾸고 이 파일은 화면용 변환 결과만 남긴다.
 */
export interface IdeaDetail {
  category: Category
  keyword: string
  hook: string
  title: string
  ideaName: string
  summary: string
  sources: Source[]
  sourceSummary: string
  keywordCard: {
    prefix?: string
    name: string
    meta: string
    metric: { icon: IconName; value: string; label: string }
  }
  whyNow: {
    stats: [StatData, StatData]
    insight: { title: string; description: string }
  }
  reactions: { headline: string; posts: Post[]; moreCount: number }
  howToBuild: { title: string; target: string; steps: Step[] }
}

export interface StatData {
  label: string
  value: string
  icon: IconName
}
