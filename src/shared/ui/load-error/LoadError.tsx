import { Button } from '../button/Button'

interface LoadErrorProps {
  message: string
  onRetry: () => void
  /** 기본 '다시 시도'. 다시 받아도 소용없을 때는 '홈으로' 등으로 바꾼다 */
  retryLabel?: string
}

/**
 * 데이터를 받지 못했을 때의 안내와 버튼. 홈·카드뉴스·보관함에서 같이 쓴다.
 * TODO(디자인 확인): 실패 상태 시안이 없어 문구와 배치는 임시다.
 */
export function LoadError({ message, onRetry, retryLabel = '다시 시도' }: LoadErrorProps) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 py-10">
      <p className="text-body-2 text-fg-tertiary">{message}</p>
      <Button variant="outline" size="medium" fullWidth={false} onClick={onRetry}>
        {retryLabel}
      </Button>
    </div>
  )
}
