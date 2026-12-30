/** 홈 휠에 필요한 만큼만 담은 아이디어 */
export interface IdeaSummary {
  id: string
  /** 아이디어가 나온 날 'YYYY-MM-DD'(한국 시간) */
  date: string
  /** # 없이 온다. 화면에서 붙인다 */
  keyword: string
  name: string
  /** 만들면 어떻게 해결되는지 */
  solution: string
}

/** 상세 화면에 나오는 아이디어 전체 */
export interface Idea extends IdeaSummary {
  /** 키워드가 무엇인지. 예전 아이디어는 빈 문자열 */
  description: string
  /** 표지의 상황 한 줄 */
  hook: string
  happening: string
  pain: string
  /** 뜰각이 추천하는 핵심 기능 2~3개 */
  features: { name: string; reason: string }[]
  /** 참고한 글(최대 3개). 없으면 화면에서 숨긴다 */
  sources: IdeaSource[]
}

export interface IdeaSource {
  title: string
  url: string
  /** 언론사 이름 */
  press: string
  /** 'YYYY-MM-DD'. 서버가 안 주면 빈 문자열 */
  date: string
}
