import { useState } from 'react'
import { requestNotificationOptIn } from '@/shared/platform/notification-permission'
import { Button } from '@/shared/ui/button/Button'
import { Header } from '@/shared/ui/header/Header'
import { ProgressBar } from '@/shared/ui/progress-bar/ProgressBar'
import { Modal, ModalContent, ModalActions } from '@/shared/ui/modal/Modal'
import { AccountLayout, FormFooter } from './AccountLayout'
import { TopicField, PurposeField } from './PreferenceFields'
import { TimePicker } from './TimePicker'
import type { Preferences } from './model'
import { completeOnboarding } from './api'
import { useAccountMutation } from './queries'

const steps = [
  ['어떤 분야의 트렌드가 궁금하세요?', '가장 관심 있는 분야를 하나 골라주세요.'],
  ['어떤 아이디어를 만들어 볼까요?', '가장 관심 있는 유형을 하나 골라주세요.'],
  ['아이디어를 언제 받아볼까요?', '최신 트렌드를 반영한 아이디어 3개를 매일 전해드려요.'],
] as const
export function OnboardingScreen({
  onDone,
  onBack,
  resetArchive,
}: {
  onDone: () => void
  onBack?: () => void
  resetArchive?: () => Promise<void>
}) {
  const [step, setStep] = useState<0 | 1 | 2>(0)
  const [topic, setTopic] = useState<NonNullable<Preferences['topic']> | null>(null)
  const [purpose, setPurpose] = useState<NonNullable<Preferences['purpose']> | null>(null)
  const [hour, setHour] = useState(8)
  const [notice, setNotice] = useState(false)
  const save = useAccountMutation(
    async (preferences: Preferences) =>
      completeOnboarding({
        ...preferences,
        notifications: preferences.notifications && (await requestNotificationOptIn()),
      }),
    resetArchive,
  )
  function finish(notifications: boolean) {
    if (!topic || !purpose || save.isPending) return
    save.mutate({ topic, purpose, hour, notifications }, { onSuccess: onDone })
  }
  return (
    <AccountLayout>
      <Header
        title=""
        titleAs="span"
        onBack={save.isPending ? undefined : step > 0 ? () => setStep(step === 2 ? 1 : 0) : onBack}
      />
      <div className="flex flex-1 flex-col px-5">
        <ProgressBar
          total={3}
          current={step + 1}
          label="온보딩 진행"
          valueText={`3단계 중 ${step + 1}단계`}
        />
        <div className="mt-6 px-1">
          <h1 className="text-head-1">{steps[step][0]}</h1>
          <p className="mt-2 whitespace-pre-line text-body-2 text-fg-secondary">{steps[step][1]}</p>
        </div>
        <div className={step === 2 ? 'flex flex-1 items-center justify-center py-8' : 'mt-6'}>
          {step === 0 ? (
            <TopicField value={topic} onChange={setTopic} />
          ) : step === 1 ? (
            <PurposeField value={purpose} onChange={setPurpose} />
          ) : (
            <TimePicker value={hour} onValueChange={setHour} />
          )}
        </div>
      </div>
      <FormFooter>
        <Button
          variant="black"
          disabled={(step === 0 && !topic) || (step === 1 && !purpose)}
          onClick={() => {
            if (step === 2) setNotice(true)
            else setStep(step === 0 ? 1 : 2)
          }}
        >
          {step === 2 ? '시작하기' : '다음'}
        </Button>
      </FormFooter>
      <Modal
        open={notice}
        onOpenChange={(open) => {
          if (!save.isPending) setNotice(open)
        }}
      >
        <ModalContent
          title="‘뜰각’에서 알림을 보내고자 합니다"
          description={
            resetArchive
              ? '알림 선택을 마치면 보관함에 저장한 아이디어를 모두 삭제해요. 삭제한 아이디어는 복구할 수 없어요.'
              : '설정에서 언제든지 알림을 변경할 수 있습니다.'
          }
        >
          {save.isError && (
            <p role="alert" className="text-body-2">
              {save.error.message}
            </p>
          )}
          <ModalActions>
            <Button
              size="medium"
              variant="tertiary"
              disabled={save.isPending}
              onClick={() => finish(false)}
            >
              허용 안 함
            </Button>
            <Button
              size="medium"
              variant="black"
              disabled={save.isPending}
              onClick={() => finish(true)}
            >
              허용
            </Button>
          </ModalActions>
        </ModalContent>
      </Modal>
    </AccountLayout>
  )
}
