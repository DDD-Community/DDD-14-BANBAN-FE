export const nicknamePath = '/users/me/nickname'

const minLength = 2
export const nicknameMaxLength = 10

export function normalizeNickname(value: string) {
  return value.normalize('NFC').trim().replace(/\s+/gu, ' ')
}

export function limitNicknameInput(draft: string) {
  const letters = [...normalizeNickname(draft)]
  return letters.length > nicknameMaxLength ? letters.slice(0, nicknameMaxLength).join('') : draft
}

export function nicknameError(value: string) {
  const length = [...value].length
  if (length < minLength || length > nicknameMaxLength) return '닉네임을 2~10자로 입력해 주세요.'
  if (!/^[A-Za-z0-9가-힣ㄱ-ㅎㅏ-ㅣ ]+$/u.test(value))
    return '한글, 영문, 숫자와 단어 사이 공백만 사용할 수 있어요.'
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
