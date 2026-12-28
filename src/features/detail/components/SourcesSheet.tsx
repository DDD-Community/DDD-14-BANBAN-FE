import type { IdeaSource } from '@/features/idea'
import { formatMonthDay } from '@/shared/lib/date'
import { BottomSheet, SheetClose, SheetRow } from '@/shared/ui/bottom-sheet/BottomSheet'
import { Button } from '@/shared/ui/button/Button'
import { Icon } from '@/shared/ui/icon/Icon'

interface SourcesSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  sources: IdeaSource[]
  onOpenSource: (url: string) => void
}

/** 참고한 글 목록. 제목·언론사·날짜를 한 줄씩 보여 주고, 누르면 원문을 연다 */
export function SourcesSheet({ open, onOpenChange, sources, onOpenSource }: SourcesSheetProps) {
  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={`참고한 글 ${sources.length}`}>
      <ul>
        {sources.map(({ title, url, press, date }) => (
          <li key={url}>
            <SheetRow onClick={() => onOpenSource(url)}>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="truncate">{title}</span>
                <span className="truncate text-caption text-fg-tertiary">
                  {press}
                  {press && date && <span className="mx-1">•</span>}
                  {date && formatMonthDay(date)}
                </span>
              </span>
              <Icon name="chevron-forward" className="shrink-0 text-gray-400" />
            </SheetRow>
          </li>
        ))}
      </ul>
      <SheetClose asChild>
        <Button variant="tertiary" size="medium">
          닫기
        </Button>
      </SheetClose>
    </BottomSheet>
  )
}
