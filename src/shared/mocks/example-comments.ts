/** 화면이 쓰는 댓글과 같은 모양이라 스토리에서 그대로 쓴다. 예시 서버는 실제 서버 모양으로 바꿔서 보낸다 */
export interface ExampleComment {
  id: string
  author: { id: string; nickname: string }
  mine: boolean
  content: string
  likeCount: number
  liked: boolean
  deleted: boolean
  replies: ExampleComment[]
}

type Draft = [
  nickname: string,
  content: string,
  likeCount: number,
  replies?: [nickname: string, content: string, likeCount: number][],
]

/** 첫 아이디어는 확정 디자인의 댓글 그대로다 */
const designed: Draft[] = [
  ['졸린 수달', '저도 매번 하나씩 찾아봤어요. 있으면 바로 쓸 것 같아요.', 12],
  [
    '바쁜 다람쥐',
    '가격까지 같이 보이면 바로 쓸 것 같아요.',
    12,
    [['신난 고래', '저도요. 층별로 보이면 더 좋겠어요', 3]],
  ],
  [
    '느긋한 고래',
    '예매 열리는 시간도 같이 알려주면 좋겠어요.',
    12,
    [['느긋한 판다', '동네별로 나눠서 보면 편할 것 같아요.', 12]],
  ],
]

/** 댓글이 많을 때와 긴 댓글을 볼 때 쓴다 */
const many: Draft[] = Array.from({ length: 23 }, (_, index): Draft => {
  if (index === 1)
    return [
      '수다쟁이 앵무새',
      '한 번에 200자까지 쓸 수 있어서 길게 적어 봅니다. 저는 옷을 팔 때마다 비슷한 물건을 열 개쯤 찾아보고 평균을 내는데, 상태를 어떻게 적느냐에 따라 값이 많이 달라지더라고요. 그래서 사진을 올리면 상태를 대신 골라 주는 기능도 있으면 좋겠어요. 그리고 팔린 값이 언제 기준인지도 같이 보이면 믿고 쓸 수 있을 것 같아요. 만들면 꼭 알려 주세요!',
      4,
    ]
  return [`지나가던 ${index + 1}번 토끼`, `이런 서비스 있으면 써 볼래요. ${index + 1}`, index % 7]
})

/** 최신이 앞. rank마다 다른 상태를 보여 준다: 1 시안 그대로, 2 많음, 3 없음, 나머지 하나 */
export function exampleComments(ideaId: string): ExampleComment[] {
  const rank = Number(ideaId.split('-').at(-1))
  const drafts =
    rank === 1
      ? designed
      : rank === 2
        ? many
        : rank === 3
          ? []
          : [designed[rank % 3] ?? designed[0]!]

  const toComment = (id: string, [nickname, content, likeCount]: Draft): ExampleComment => ({
    id,
    author: { id: `user-${nickname}`, nickname },
    mine: false,
    content,
    likeCount,
    liked: false,
    deleted: false,
    replies: [],
  })

  return drafts.map((draft, index) => {
    const id = `${ideaId}:${index + 1}`
    return {
      ...toComment(id, draft),
      replies: (draft[3] ?? []).map((reply, order) => toComment(`${id}:${order + 1}`, reply)),
    }
  })
}
