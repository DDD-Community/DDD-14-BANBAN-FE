import { expect, it } from 'vitest'
import { coverFor, driveImageUrl } from './covers'

it('구글 드라이브 보기 링크를 썸네일 이미지 주소로 바꾼다', () => {
  expect(
    driveImageUrl(
      'https://drive.google.com/file/d/1hUrdzmC0hwL6_ibQh3FL7xkKtUnRXdV5/view?usp=drive_link',
    ),
  ).toBe('https://drive.google.com/thumbnail?id=1hUrdzmC0hwL6_ibQh3FL7xkKtUnRXdV5&sz=w1080')
  expect(driveImageUrl('https://drive.google.com/open?id=1hUrdzmC0hwL6_ibQh3FL7xk')).toBe(
    'https://drive.google.com/thumbnail?id=1hUrdzmC0hwL6_ibQh3FL7xk&sz=w1080',
  )
  expect(driveImageUrl('https://example.com/a.png')).toBeUndefined()
  expect(driveImageUrl(null)).toBeUndefined()
})

it('서버 사진이 없으면 분야별 내장 사진을 쓰고, 있으면 내장 사진을 대체용으로 함께 준다', () => {
  const bundled = coverFor('GAME')
  expect(bundled.coverImage).toBe(bundled.coverFallback)
  const remote = coverFor('GAME', 'https://drive.google.com/file/d/abcdefghijklmn/view')
  expect(remote.coverImage).toBe('https://drive.google.com/thumbnail?id=abcdefghijklmn&sz=w1080')
  expect(remote.coverFallback).toBe(bundled.coverFallback)
})
