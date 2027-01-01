import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { cn } from '@/shared/lib/cn'
import type { Notify } from '@/shared/ui/toast/Toast'
import builderImage from '../assets/try-builder.png'
import userImage from '../assets/try-user.png'
import { exampleMode } from '../api'
import type { ReactionType } from '../model'
import { useToggleReaction } from '../mutations'
import { reactionsQueryOptions } from '../queries'
import { HeartCount } from './HeartCount'

const cards: { type: ReactionType; image: string; title: string; description: string }[] = [
  { type: 'USER', image: userImage, title: '유저로', description: '사용하고 싶어요' },
  { type: 'BUILDER', image: builderImage, title: '빌더로', description: '만들어보고 싶어요' },
]

interface TryCardsProps {
  ideaId: string
  onNotify: Notify
}

/** 피그마 like to try section. 둘 다 누를 수 있고, 다시 누르면 풀린다 */
export function TryCards({ ideaId, onNotify }: TryCardsProps) {
  return (
    <section className="flex flex-col gap-4 bg-real-white p-7">
      <h2 className="text-head-2-s text-fg-primary">이렇게 해보고 싶어요</h2>
      <div className="flex gap-4">
        {cards.map((card) => (
          <TryCard key={card.type} {...card} ideaId={ideaId} onNotify={onNotify} />
        ))}
      </div>
    </section>
  )
}

function TryCard({
  type,
  image,
  title,
  description,
  ideaId,
  onNotify,
}: (typeof cards)[number] & TryCardsProps) {
  const { data, isLoading, refetch } = useQuery(reactionsQueryOptions(ideaId))
  const toggle = useToggleReaction(ideaId, type)
  const { count, reacted = false } = data?.[type] ?? {}
  const [pressed, setPressed] = useState(false)

  return (
    <button
      type="button"
      aria-pressed={reacted}
      aria-label={`${title} ${description}${count === undefined ? '' : `, ${count}명`}`}
      disabled={isLoading}
      onClick={() => {
        if (!exampleMode()) return onNotify('아직 준비 중이에요', true)
        // 하트 수를 못 받았으면 누를 때 다시 받는다
        if (!data) return void refetch()
        setPressed(true)
        toggle.mutate(!reacted, {
          onError: () => onNotify('하트를 남기지 못했어요', true),
        })
      }}
      className={cn(
        'flex h-[202px] min-w-0 flex-1 flex-col items-center justify-center gap-3 rounded-2xl bg-real-white px-3 py-4 shadow-card-light outline-none focus-visible:ring-2 focus-visible:ring-gray-900',
        'transition-transform duration-200 ease-out active:scale-96 active:duration-100 motion-reduce:transition-none',
        reacted && '-translate-y-1.5',
        reacted && pressed && 'animate-lift motion-reduce:animate-none',
      )}
    >
      <img src={image} alt="" className="size-20" />
      <span className="flex flex-col items-center">
        <span className="text-head-2-s text-fg-primary">{title}</span>
        <span className="text-body-3-r text-fg-tertiary">{description}</span>
      </span>
      <HeartCount filled={reacted} count={count} popping={pressed} className="text-chips" />
    </button>
  )
}
