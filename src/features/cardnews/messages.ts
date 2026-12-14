/**
 * 북마크를 눌렀을 때 띄우는 토스트 문구. 홈 카드와 카드뉴스 상세가 같은 문구를 쓴다.
 * 저장·해제 둘 다 띄운다(디자이너 확인).
 */
export function saveToastMessage(saved: boolean, failed = false) {
  if (failed) return saved ? '보관함에 저장하지 못했어요' : '보관함에서 삭제하지 못했어요'
  return saved ? '보관함에 저장했어요' : '보관함에서 삭제했어요'
}
