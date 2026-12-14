import type { IdeaDetail } from './model'
import geekNews from './assets/source-geeknews.webp'
import gitHub from './assets/source-github.webp'

/** Storybook·테스트용 예시 데이터 — 피그마 '상세보기 AI 도구' 문구 그대로. */
export const devAiIdea: IdeaDetail = {
  category: 'dev-ai',
  keyword: '#MCP',
  hook: '깃허브 별이 하루 만에 2천 개',
  title: 'MCP 서버, 비교하는 건 어때?',
  ideaName: 'MCP 서버 비교 보드',
  summary: '편의점별 재고를 사람들이 실시간으로 제보해요',
  sources: [
    { name: 'GitHub', logo: gitHub },
    { name: 'GeekNews', logo: geekNews },
  ],
  sourceSummary: 'GitHub 트렌딩 · GeekNews 8건 · 12월 1일 수집',
  keywordCard: {
    prefix: 'mjmirza/',
    name: 'app-store-compliance',
    meta: 'GitHub 트렌딩 · 12. 1. 수집',
    metric: { icon: 'star', value: '2.3K', label: '받은 별' },
  },
  whyNow: {
    stats: [
      { label: '오늘 받은 별', value: '2,300개', icon: 'star' },
      { label: 'GeekNews 글', value: '8건', icon: 'folder' },
    ],
    insight: {
      title: '정리해 주는 쪽이 이긴다',
      description: '새 MCP 서버가 매일 쏟아지면서 뭘 써야\n할지 모르겠다는 글이 느는 중',
    },
  },
  reactions: {
    headline: '“너무 많아서 못 고름”',
    posts: [
      {
        text: 'MCP 서버 30개 써보고 정리해봤습니다',
        source: 'GeekNews',
        url: 'https://example.com/1',
      },
      {
        text: 'MCP 뭐부터 깔아야 하나요? 추천 좀',
        source: '커뮤니티',
        url: 'https://example.com/2',
      },
      { text: 'MCP 설정하다 하루 다 갔네요', source: '블로그', url: 'https://example.com/3' },
    ],
    moreCount: 12,
  },
  howToBuild: {
    title: '주말에 만드는 비교보드',
    target: '처음 MCP를 깔아보는 개발자',
    steps: [
      { title: '서버 목록 자동 수집', description: 'GitHub에서 MCP 저장소 매일 모으기' },
      { title: '비교 표', description: '기능 · 설치 난이도 · 별 증가' },
      { title: '설정 복사', description: '설정 JSON을 한 번에 복사' },
    ],
  },
}
