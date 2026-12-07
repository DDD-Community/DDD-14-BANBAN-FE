import type { RichText as RichTextValue } from '../model'

/** RichText를 그린다. em 조각에는 emClassName을 입힌다. */
export function RichText({ value, emClassName }: { value: RichTextValue; emClassName: string }) {
  if (typeof value === 'string') return value
  return value.map((part, index) =>
    typeof part === 'string' ? (
      part
    ) : (
      <em key={index} className={emClassName}>
        {part.em}
      </em>
    ),
  )
}
