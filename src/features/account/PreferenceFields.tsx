import * as ToggleGroup from '@radix-ui/react-toggle-group'
import { Icon, type IconName } from '@/shared/ui/icon/Icon'
import { topics, purposes } from './model'

const topicIcons: Record<keyof typeof topics, IconName> = {
  development: 'code',
  game: 'game',
  shopping: 'sell',
  sports: 'sports',
  entertainment: 'mic',
  food: 'food',
}
const purposeDetails: Record<keyof typeof purposes, [IconName, string]> = {
  trend: ['comedy', '가볍게 만들고 공유하며 반응 살펴보기'],
  tool: ['tool', '일상 속 불편을 해결하는 도구 만들기'],
  business: ['money', '수익을 낼 수 있는 구조를 가진 서비스'],
}
const choice =
  'flex min-h-[104px] rounded-lg border border-transparent bg-white p-4 text-left text-fg-primary outline-offset-2 data-[state=on]:border-fg-primary data-[state=on]:bg-real-white data-[state=on]:shadow-drop-2'

export function TopicField({
  value,
  onChange,
}: {
  value: keyof typeof topics | null
  onChange: (value: keyof typeof topics) => void
}) {
  return (
    <ToggleGroup.Root
      type="single"
      value={value ?? ''}
      aria-label="관심 분야"
      className="grid grid-cols-2 gap-4"
      onValueChange={(key) => {
        if (Object.hasOwn(topics, key)) onChange(key as keyof typeof topics)
      }}
    >
      {Object.entries(topics).map(([key, label]) => (
        <ToggleGroup.Item
          key={key}
          value={key}
          className={choice + ' flex-col items-start justify-center gap-3'}
        >
          <Icon name={topicIcons[key as keyof typeof topics]} size={24} />
          <span className="text-head-3">{label}</span>
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  )
}
export function PurposeField({
  value,
  onChange,
}: {
  value: keyof typeof purposes | null
  onChange: (value: keyof typeof purposes) => void
}) {
  return (
    <ToggleGroup.Root
      type="single"
      value={value ?? ''}
      aria-label="관심 유형"
      className="grid gap-4"
      onValueChange={(key) => {
        if (Object.hasOwn(purposes, key)) onChange(key as keyof typeof purposes)
      }}
    >
      {Object.entries(purposes).map(([key, label]) => {
        const [icon, detail] = purposeDetails[key as keyof typeof purposes]
        return (
          <ToggleGroup.Item key={key} value={key} className={choice + ' items-center gap-5'}>
            <Icon name={icon} size={24} />
            <span className="grid gap-2">
              <span className="text-head-3">{label}</span>
              <span className="text-body-2 text-fg-secondary">{detail}</span>
            </span>
          </ToggleGroup.Item>
        )
      })}
    </ToggleGroup.Root>
  )
}
