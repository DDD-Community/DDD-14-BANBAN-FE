import { Button } from '@/shared/ui/button/Button'
import { Icon } from '@/shared/ui/icon/Icon'

export function ArchiveEmpty({
  tab,
  onGoHome,
}: {
  tab: 'ideas' | 'comments'
  onGoHome: () => void
}) {
  const comments = tab === 'comments'
  return (
    <div className="flex flex-col items-center gap-6 text-center text-fg-tertiary">
      <div className="flex flex-col items-center gap-4">
        <Icon name="archive" size={48} className="text-gray-500" />
        <div className="flex flex-col gap-1">
          <p className="text-head-2">
            {comments ? '아직 작성한 댓글이 없어요' : '아직 저장한 아이디어가 없어요'}
          </p>
          <p className="text-body-1">
            {comments
              ? '아이디어에 댓글을 남기면 여기에 모여요'
              : '마음에 드는 아이디어를 저장해 보세요'}
          </p>
        </div>
      </div>
      {!comments && (
        <Button variant="black" className="px-6 py-4" fullWidth={false} onClick={onGoHome}>
          아이디어 둘러보기
        </Button>
      )}
    </div>
  )
}
