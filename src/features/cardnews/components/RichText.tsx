import type { RichText as RichTextValue } from '../model'

/** `**강조**` 표기를 잘라 강조 부분에만 emClassName을 입힌다. 짝이 안 맞는 `**`는 글자 그대로 둔다. */
export function RichText({ value, emClassName }: { value: RichTextValue; emClassName: string }) {
  const parts = value.split(/\*\*(.+?)\*\*/g)
  // split 결과는 [일반, 강조, 일반, 강조, …] 순서다
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <em key={index} className={emClassName}>
        {part}
      </em>
    ) : (
      part
    ),
  )
}
