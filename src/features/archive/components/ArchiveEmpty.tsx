import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button/Button'

interface ArchiveEmptyProps {
  onGoHome: () => void
  className?: string
}

/**
 * 피그마 보관함(비어있음).
 * TODO(디자인 확인): 위쪽 상자 그림과 버튼 문구는 MCP 사용 한도로 받지 못해 비워 두었다/임시 문구다.
 */
export function ArchiveEmpty({ onGoHome, className }: ArchiveEmptyProps) {
  return (
    <div className={cn('flex flex-col items-center gap-6 px-[50px] text-center', className)}>
      <div className="flex flex-col gap-1">
        <p className="text-head-2 text-fg-primary">아직 저장한 아이디어가 없어요</p>
        <p className="text-body-1 text-fg-tertiary">마음에 드는 아이디어를 저장해 보세요</p>
      </div>
      <Button variant="black" onClick={onGoHome}>
        오늘의 아이디어 보러 가기
      </Button>
    </div>
  )
}
