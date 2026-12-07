import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/icon/Icon'

export interface Post {
  /** 글 제목이나 인용문 */
  text: string
  /** 출처 이름 (GeekNews, 커뮤니티 등) */
  source: string
  url: string
}

/** 피그마 insight card/Post — 라임 세로줄 + 인용문 + 출처·원문 보기 링크. */
export function PostItem({ post, className }: { post: Post; className?: string }) {
  return (
    <li className={cn('flex gap-3.5', className)}>
      <span aria-hidden className="w-1 shrink-0 rounded-[2px] bg-lime" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="text-body-2 text-gray-600">“{post.text}”</p>
        <p className="flex items-center gap-1 text-body-3 text-gray-500">
          {post.source}
          <a
            href={post.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-0.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
          >
            원문 보기
            <Icon name="chevron-right-small" />
            <span className="sr-only">(새 창)</span>
          </a>
        </p>
      </div>
    </li>
  )
}

/** 피그마 PostList — Post를 20px 간격으로. */
export function PostList({ posts, className }: { posts: Post[]; className?: string }) {
  return (
    <ul className={cn('flex flex-col gap-5', className)}>
      {posts.map((post) => (
        <PostItem key={post.url} post={post} />
      ))}
    </ul>
  )
}
