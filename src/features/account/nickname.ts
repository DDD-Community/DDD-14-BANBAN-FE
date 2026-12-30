export const nicknamePath = '/users/me/nickname'

const minLength = 2
export const nicknameMaxLength = 10

function cleanInput(value: string) {
  return value.normalize('NFC').trimStart().replace(/\s+/gu, ' ')
}

export function normalizeNickname(value: string) {
  return cleanInput(value).trimEnd()
}

export function limitNicknameInput(draft: string) {
  // 다음 단어를 입력할 수 있게 편집 중에는 맨 끝의 공백 한 칸만 남긴다.
  const input = cleanInput(draft)
  const letters = [...input]
  if (letters.length <= nicknameMaxLength) return input
  return letters.slice(0, nicknameMaxLength).join('').trimEnd()
}

// 피그마 '닉네임 정책'의 금지 유형별 예시. 표시·저장할 값은 바꾸지 않고 검사용으로만 공백을 뺀다.
const forbiddenExpressions = [
  /미친|[시씨씹]발|병신|등신|개새끼|지랄|꺼져|좆|씹새|fuck|bitch|asshole/i,
  /[ㅅㅆ]ㅂ|ㅂㅅ|ㅄ|ㅁㅊ|ㄱㅅㄲ|ㅈㄹ/,
  /한남충|김치녀|맘충|짱깨|쪽바리|틀딱|급식충|장애충/,
  /섹스|쎅스|야동|포르노|성관계|자위행위|성기노출|porn/i,
]

function hasForbiddenExpression(value: string) {
  const compact = value.replaceAll(' ', '')
  // 예외 단어가 있어도 그 앞뒤에 붙인 금칙어는 계속 검사한다.
  const checked = compact.replace(/시발점|시발역|등신대|팔등신|8등신/g, ' ')
  if (forbiddenExpressions.some((pattern) => pattern.test(checked))) return true
  return /새끼(?!고양이|강아지|동물|손가락|발가락)/.test(compact)
}

export function nicknameError(value: string) {
  const length = [...value].length
  if (length < minLength) return '닉네임은 2자 이상 입력해주세요.'
  if (length > nicknameMaxLength) return '닉네임은 10자 이하로 입력해주세요.'
  if (!/^[A-Za-z0-9가-힣ㄱ-ㅎㅏ-ㅣ ]+$/u.test(value)) return '닉네임은 한글, 영문, 숫자만 가능해요'
  if (hasForbiddenExpression(value))
    return '사용할 수 없는 표현이 포함되어 있어요. 다른 닉네임을 입력해 주세요.'
  return ''
}

export function parseNickname(input: unknown) {
  if (
    input &&
    typeof input === 'object' &&
    'nickname' in input &&
    typeof input.nickname === 'string' &&
    input.nickname.trim()
  )
    return input.nickname
  throw new Error('닉네임 응답을 확인하지 못했어요.')
}
