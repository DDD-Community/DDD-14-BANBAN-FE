import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * app.css 에 정의한 타이포그래피 이름.
 * tailwind-merge 가 text-head-2(글자 크기)와 text-fg-primary(글자 색)를 같은 그룹으로 보고
 * 하나를 지우지 않도록 글자 크기 그룹으로 등록한다.
 */
const typography = [
  'big',
  'title-1',
  'head-1',
  'head-2',
  'head-2-b',
  'head-2-s',
  'head-3',
  'body-1',
  'body-2',
  'body-2-b',
  'body-2-sb',
  'body-2-r',
  'body-3',
  'body-3-sb',
  'body-3-r',
  'button',
  'chips',
  'caption',
]

const twMerge = extendTailwindMerge({
  extend: { classGroups: { 'font-size': [{ text: typography }] } },
})

/** 조건부 클래스를 합치고, 충돌하는 Tailwind 클래스는 뒤에 온 것만 남긴다. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
