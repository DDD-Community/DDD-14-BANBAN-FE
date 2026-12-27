/** 기기 설정의 '동작 줄이기'가 켜져 있는지 */
export const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
