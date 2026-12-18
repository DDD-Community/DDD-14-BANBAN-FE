import type { IconName } from '@/shared/ui/icon/Icon'
import type { Category } from '@/shared/lib/category'
import type { Post } from './components/PostList'
import type { Source } from './components/SourceChip'
import type { Step } from './components/StepList'

/**
 * 상세 화면(펼쳐보기)에 필요한 데이터 모양.
 */
export interface IdeaDetail {
  category: Category
  categoryName?: string
  keyword: string
  hook: string
  title: string
  ideaName: string
  summary: string
  /** 제목 영역 뒤 사진. 없으면 카테고리 색을 깐다 */
  coverImage?: string
  coverFallback?: string
  sources: Source[]
  sourceSummary: string
  keywordCard: {
    prefix?: string
    name: string
    meta: string
    metric?: { icon: IconName; value: string; label: string }
  }
  whyNow: {
    stats: [StatData, StatData]
    insight: { title: string; description: string }
  }
  reactions: { headline: string; posts: Post[]; moreCount: number }
  howToBuild: { title: string; target: string; steps: Step[] }
}

interface StatData {
  label: string
  value: string
  icon: IconName
}
