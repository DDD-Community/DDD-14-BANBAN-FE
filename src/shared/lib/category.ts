/** 아이디어 카테고리. 카드뉴스 테마·인사이트 카드 색이 카테고리마다 다르다. */
export type Category = 'dev-ai' | 'sports' | 'food' | 'entertainment'

export const categoryLabel: Record<Category, string> = {
  'dev-ai': '개발 / AI도구',
  sports: '스포츠 / 게임',
  food: '음식 / 라이프',
  entertainment: '연예 / 쇼핑',
}
