import { describe, expect, it } from 'vitest'
import { limitNicknameInput, nicknameError, normalizeNickname } from './nickname'

describe('닉네임 정책', () => {
  it('앞뒤 공백을 빼고 사이 공백과 분리된 한글 자모를 정리한다', () => {
    expect(normalizeNickname('  가  \t  나  ')).toBe('가 나')
    expect(limitNicknameInput('  조용한   ')).toBe('조용한 ')
    expect(limitNicknameInput('  조용한   코끼리')).toBe('조용한 코끼리')
  })

  it('가운데 공백을 포함해 2~10자만 허용하고, 붙여넣기도 10자에서 자른다', () => {
    expect(nicknameError('가')).toContain('2자 이상')
    expect(nicknameError('가1')).toBe('')
    expect(nicknameError('가나다라 ABC12')).toBe('')
    expect(nicknameError('가나다라 ABC123')).toContain('10자 이하')
    expect(limitNicknameInput('  가나다라   ABC123')).toBe('가나다라 ABC12')
    expect(limitNicknameInput('123456789 0')).toBe('123456789')
    expect(limitNicknameInput('123456789😺나')).toBe('123456789😺')
  })

  it.each(['새우!@#$', '러너🐈', 'abc-1', '소라_게', 'A\u200bB'])(
    '허용 문자 외 입력을 거부한다 (%s)',
    (value) => {
      expect(nicknameError(value)).toBe('닉네임은 한글, 영문, 숫자만 가능해요')
    },
  )

  it.each([
    '미친',
    '시 발',
    'ㅅㅂ',
    'ㅂ ㅅ',
    '멋진ㅅㅂ',
    '개새끼',
    '김치녀',
    '포르노',
    '새끼고양이ㅅㅂ',
  ])('금지 표현과 자음·띄어쓰기 우회를 검사한다 (%s)', (value) =>
    expect(nicknameError(value)).toContain('사용할 수 없는 표현'),
  )

  it.each([
    '새끼고양이',
    '새끼 고양이',
    '새끼손가락',
    '시발점',
    '등신대',
    '조용한 코끼리',
    'ABC 가나다12',
  ])('정상적인 표현은 허용한다 (%s)', (value) => expect(nicknameError(value)).toBe(''))
})
