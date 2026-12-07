import type { CardNews } from '../model'
import devAiCover from './dev-ai-cover.webp'
import entertainmentCover from './entertainment-cover.webp'
import sportsCover from './sports-cover.webp'

/** Storybook·테스트용 예시 데이터 — 피그마 '카드뉴스 종류' 문구 그대로. */
export const devAiCardNews: CardNews = {
  id: 'mcp-board',
  category: 'dev-ai',
  keyword: '#MCP',
  hook: '깃허브 별이 하루 만에 2천 개',
  title: ['MCP 서버,\n', { em: '비교해주면 어때?' }],
  ideaName: 'MCP 서버 비교 보드',
  coverImage: devAiCover,
  whyNow: {
    metricLabel: 'MCP 저장소 오늘 받은 별',
    value: '+2,300',
    source: 'GITHUB 트렌딩 12.01 수집',
    description: '새 MCP 서버가 매일 쏟아지면서\n뭘 써야 할지 모르겠다는 글이 느는 중',
    conclusion: '정리해주는 쪽이 이긴다',
  },
  reactions: {
    headline: ['“너무 많아서 ', { em: '못 고름' }, '”'],
    posts: [
      {
        text: 'MCP 서버 30개 써보고 정리해봤습니다',
        source: 'GeekNews',
        date: '11.30',
        url: 'https://example.com/a1',
      },
      {
        text: 'MCP 뭐부터 깔아야 하나요? 추천 좀',
        source: '커뮤니티',
        date: '11.30',
        url: 'https://example.com/a2',
      },
      {
        text: 'MCP 설정하다 하루 다 갔네요',
        source: '블로그',
        date: '11.30',
        url: 'https://example.com/a3',
      },
    ],
  },
  actionPlan: {
    title: '주말에 만드는 비교 보드',
    target: '처음 MCP를 깔아보는 개발자',
    steps: [
      { title: '서버 목록 자동 수집', description: 'GITHUB에서 MCP 저장소 매일 모으기' },
      { title: '비교 표', description: '기능 • 설치 난이도 • 별 증가' },
      { title: '설정 복사', description: '설정 JSON을 한 번에 복사' },
    ],
    estimate: '혼자 주말 1번이면 첫 버전 (예상)',
  },
}

export const foodCardNews: CardNews = {
  id: 'dujjonku-map',
  category: 'food',
  keyword: '#두쫀쿠',
  hook: '편의점 5곳을 돌아도 없는',
  title: '두쫀쿠,\n지도로 찾게 하면?',
  ideaName: '두쫀쿠 재고 제보 지도',
  whyNow: {
    metricLabel: '#두쫀쿠 검색 관심도',
    value: '+2,300',
    source: '지난 4주 대비 · 11.24 수집',
    description: 'SNS 인증샷이 퍼지면서\n입고 당일 품절이 이어지는 중',
    conclusion: '지금이 만들 타이밍',
  },
  reactions: {
    headline: ['다들 “', { em: '못 사서' }, '” 난리'],
    posts: [
      {
        text: '편의점 5곳 돌았는데 두쫀쿠 하나도 없음',
        source: '블로그',
        date: '11.23',
        url: 'https://example.com/b1',
      },
      {
        text: '두쫀쿠 재입고 알림 받는 방법 아시는 분?',
        source: '카페',
        date: '11.22',
        url: 'https://example.com/b2',
      },
      {
        text: "'두쫀쿠 대란'… 중고거래 웃돈까지 붙었다",
        source: '뉴스',
        date: '11.22',
        url: 'https://example.com/b3',
      },
    ],
  },
  actionPlan: {
    title: ['MVP는 ', { em: '기능 3개' }, '면 충분'],
    target: '품절 때마다 헛걸음하는 디저트 덕후',
    steps: [
      { title: '재고 제보 버튼', description: '매장에서 본 재고를 3초 만에 올리기' },
      { title: '근처 매장 지도', description: '최근 제보가 있는 매장만 표시' },
      { title: '입고 알림', description: '찜한 매장에 재고가 뜨면 푸시' },
    ],
    estimate: '혼자 주말 2번이면 첫 버전 (예상)',
  },
}

export const entertainmentCardNews: CardNews = {
  id: 'award-vote',
  category: 'entertainment',
  keyword: '#연말시상식',
  hook: '올해도 수상 결과에 말이 많은',
  title: '연말 시상식,\n내가 직접 뽑아보면?',
  ideaName: '나만의 시상식 투표판',
  coverImage: entertainmentCover,
  whyNow: {
    metricLabel: '#연말시상식 검색 관심도',
    value: '+410%',
    source: '지난 4주 대비 · 12.01 수집',
    description: ['시상식 시즌이 시작되면서\n', { em: '수상 예측 글' }, '이 쏟아지는 중'],
    conclusion: '시즌 2주 안에 열어야 함',
  },
  reactions: {
    headline: ['“이건 ', { em: '내가 뽑을래' }, '”'],
    posts: [
      {
        text: '올해 대상은 무조건 이 사람 아닌가요',
        source: '커뮤니티',
        date: '11.30',
        url: 'https://example.com/c1',
      },
      {
        text: '팬들끼리 시상식 예측 투표 열었어요',
        source: '카페',
        date: '11.29',
        url: 'https://example.com/c2',
      },
      {
        text: '"공정성 논란" 올해도 반복될까',
        source: '뉴스',
        date: '11.29',
        url: 'https://example.com/c3',
      },
    ],
  },
  actionPlan: {
    title: ['투표판은 ', { em: '기능 3개' }, '면 끝'],
    target: '시상식 시즌마다 단톡방이 뜨거운 팬',
    steps: [
      { title: '부문별 투표', description: '대상 · 신인상 등 내 1등 고르기' },
      { title: '결과 카드 공유', description: '스토리용 이미지로 저장' },
      { title: '친구와 비교', description: '같은 픽 비율 보여주기' },
    ],
    estimate: '혼자 주말 2번이면 첫 버전 (예상)',
  },
}

export const sportsCardNews: CardNews = {
  id: 'running-crew',
  category: 'sports',
  keyword: '#러닝크루',
  hook: '혼자 뛰다 지친',
  title: '러닝 크루,\n동네에서 바로 찾으면?',
  ideaName: '동네 러닝 크루 매칭',
  coverImage: sportsCover,
  whyNow: {
    metricLabel: '#러닝크루 검색 관심도',
    value: '+180%',
    source: '지난 4주 대비 · 12.01 수집',
    description: ['연말 마라톤 접수가 몰리면서 ', { em: '같이 뛸 사람' }, '을\n찾는 글이 느는 중'],
    conclusion: '접수 시즌이 기회',
  },
  reactions: {
    headline: ['“', { em: '같이' }, ' 뛸 사람 구해요”'],
    posts: [
      {
        text: '페이스 6분대 같이 뛰실 분 구해요',
        source: '카페',
        date: '11.23',
        url: 'https://example.com/d1',
      },
      {
        text: '러닝크루 들어가기 무서운 사람 저만?',
        source: '커뮤니티',
        date: '11.29',
        url: 'https://example.com/d2',
      },
      {
        text: '2030 러닝 열풍, 크루 가입 늘어',
        source: '뉴스',
        date: '11.28',
        url: 'https://example.com/d3',
      },
    ],
  },
  actionPlan: {
    title: ['매칭은 ', { em: '기능 3개' }, '로 충분'],
    target: '혼자 뛰다 꾸준함을 잃은 직장인',
    steps: [
      { title: '페이스 · 시간 입력', description: '내 페이스와 가능한 요일 고르기' },
      { title: '근처 크루 지도', description: '동네 공원 기준으로 표시' },
      { title: '첫 러닝 신청', description: '크루장에게 바로 참여 요청' },
    ],
    estimate: '혼자 주말 2번이면 첫 버전 (예상)',
  },
}

export const allCardNews = [devAiCardNews, foodCardNews, entertainmentCardNews, sportsCardNews]
