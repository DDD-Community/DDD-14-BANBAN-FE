import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button/Button'
import emptyBox from '../assets/empty-box.webp'

interface ArchiveEmptyProps {
  onGoHome: () => void
  className?: string
}

/** 피그마 보관함(아무것도 저장하지 않음) — 빈 상자 그림, 안내 문구, 홈으로 가는 버튼. */
export function ArchiveEmpty({ onGoHome, className }: ArchiveEmptyProps) {
  return (
    <div className={cn('flex flex-col items-center gap-6 text-center', className)}>
      <img src={emptyBox} alt="" width={220} height={220} className="size-[220px]" />
      <div className="flex flex-col gap-1">
        <p className="text-head-2 text-fg-primary">아직 저장한 아이디어가 없어요</p>
        <p className="text-body-1 text-fg-secondary">마음에 드는 아이디어를 저장해 보세요</p>
      </div>
      <Button variant="black" className="w-[293px]" fullWidth={false} onClick={onGoHome}>
        아이디어 둘러보기
      </Button>
    </div>
  )
}
