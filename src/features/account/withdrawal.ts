export const withdrawalReasons = {
  ideas: '아이디어가 기대와 달랐어요',
  notifications: '알림이 너무 자주 와요',
  usage: '자주 사용하지 않게 됐어요',
  alternative: '다른 서비스를 이용하고 있어요',
  other: '기타',
} as const

export type WithdrawalReason = keyof typeof withdrawalReasons
export type WithdrawalSurvey = { reasons: WithdrawalReason[]; comment: string }

export function isWithdrawalSurvey(value: unknown): value is WithdrawalSurvey {
  if (!value || typeof value !== 'object' || !('reasons' in value) || !('comment' in value))
    return false
  const { reasons, comment } = value
  return (
    Array.isArray(reasons) &&
    reasons.every(
      (reason: unknown) => typeof reason === 'string' && Object.hasOwn(withdrawalReasons, reason),
    ) &&
    new Set(reasons).size === reasons.length &&
    typeof comment === 'string' &&
    comment.length <= 100 &&
    (comment === '' || reasons.includes('other'))
  )
}
