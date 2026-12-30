import { useId, useLayoutEffect, useRef } from 'react'
import type { KeyboardEvent } from 'react'
import { cn } from '@/shared/lib/cn'
import styles from './TimePicker.module.css'

const periods = ['오전', '오후']
const hours = Array.from({ length: 12 }, (_, index) => `${index + 1}시`)
const rowHeight = 36

type WheelProps = {
  label: string
  options: string[]
  index: number
  onChange: (index: number) => void
}

function Wheel({ label, options, index, onChange }: WheelProps) {
  const list = useRef<HTMLDivElement>(null)
  const id = useId()

  // 외부 값 변경만 휠에 동기화해 터치 스크롤 중 브라우저의 관성을 유지한다.
  useLayoutEffect(() => {
    const el = list.current
    if (el && Math.round(el.scrollTop / rowHeight) !== index) {
      el.scrollTop = index * rowHeight
    }
  }, [index])

  function select(next: number) {
    if (list.current) list.current.scrollTop = next * rowHeight
    if (next !== index) onChange(next)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    let next: number
    switch (event.key) {
      case 'ArrowUp':
        next = Math.max(0, index - 1)
        break
      case 'ArrowDown':
        next = Math.min(options.length - 1, index + 1)
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = options.length - 1
        break
      default:
        return
    }
    event.preventDefault()
    select(next)
  }

  return (
    <div
      ref={list}
      role="listbox"
      aria-label={label}
      tabIndex={0}
      aria-activedescendant={`${id}-${index}`}
      className={styles.wheel}
      style={{ paddingBlock: `calc((var(--wheel-height) - ${rowHeight}px) / 2)` }}
      onKeyDown={handleKeyDown}
      onScroll={(event) => {
        const next = Math.max(
          0,
          Math.min(options.length - 1, Math.round(event.currentTarget.scrollTop / rowHeight)),
        )
        if (next !== index) onChange(next)
      }}
    >
      {options.map((option, i) => (
        <button
          type="button"
          role="option"
          tabIndex={-1}
          id={`${id}-${i}`}
          key={option}
          aria-selected={i === index}
          style={{ height: rowHeight }}
          className="block w-full snap-center text-center text-head-2 text-fg-tertiary aria-selected:font-semibold aria-selected:text-fg-primary"
          onClick={() => {
            list.current?.focus({ preventScroll: true })
            select(i)
          }}
        >
          {option}
        </button>
      ))}
    </div>
  )
}

type TimePickerProps = {
  /** 24시간제 정수. 0은 자정, 12는 정오. */
  value: number
  onValueChange: (hour: number) => void
  label?: string
  className?: string
}

export function TimePicker({
  value,
  onValueChange,
  label = '알림 시간',
  className,
}: TimePickerProps) {
  if (!Number.isInteger(value) || value < 0 || value > 23) {
    throw new RangeError('TimePicker의 value는 0부터 23까지의 정수여야 합니다.')
  }

  const period = value < 12 ? 0 : 1
  const hour = value % 12 || 12

  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'relative isolate flex h-[244px] w-[220px] max-w-full items-center justify-center rounded-2xl border border-line-default bg-real-white px-2 [--wheel-height:216px]',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2 top-1/2 -z-10 h-9 -translate-y-1/2 rounded-lg bg-gray-100"
      />
      <Wheel
        label="오전/오후"
        options={periods}
        index={period}
        onChange={(next) => onValueChange(next * 12 + (hour % 12))}
      />
      <Wheel
        label="시"
        options={hours}
        index={hour - 1}
        onChange={(next) => onValueChange(period * 12 + ((next + 1) % 12))}
      />
    </div>
  )
}
