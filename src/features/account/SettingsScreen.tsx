import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Button } from '@/shared/ui/button/Button'
import { Header } from '@/shared/ui/header/Header'
import { Icon } from '@/shared/ui/icon/Icon'
import { ConfirmModal } from '@/shared/ui/modal/Modal'
import { AccountLayout, FormFooter } from './AccountLayout'
import { TopicField, PurposeField } from './PreferenceFields'
import { TimePicker } from './TimePicker'
import { topics, purposes, displayHour, type Account, type Preferences } from './model'
import { signOut } from './api'
import { preferencesOptions, saveAccountPreferences, useAccountMutation } from './queries'
import { InfoDialog, type InfoPage } from './InfoDialog'
import { changeMessage, nextDeliveryDate, editLabels, type EditField } from './settings-copy'

type Persist = (changes: Partial<Preferences>) => Promise<void>

function Row({ label, value, onClick }: { label: string; value?: string; onClick: () => void }) {
  return (
    <button
      className="flex min-h-14 w-full items-center justify-between gap-2 text-left text-body-1"
      onClick={onClick}
    >
      {label}
      <span className="flex items-center gap-2 text-fg-tertiary">
        {value}
        <Icon name="chevron-right-small" />
      </span>
    </button>
  )
}
function Editor({
  field,
  preferences,
  onBack,
  onSaved,
  persist,
}: {
  field: EditField
  preferences: Preferences
  onBack: () => void
  onSaved: (text: string) => void
  persist: Persist
}) {
  const [draft, setDraft] = useState(preferences)
  const save = useMutation({ mutationFn: persist, scope: { id: 'update-preferences' } })
  const [nextDate] = useState(() => nextDeliveryDate(new Date()))
  return (
    <AccountLayout>
      <Header title={editLabels[field] + ' 변경'} align="center" onBack={onBack} />
      <div className="mt-2 px-5">
        {field === 'topic' ? (
          <TopicField value={draft.topic} onChange={(topic) => setDraft({ ...draft, topic })} />
        ) : field === 'purpose' ? (
          <PurposeField
            value={draft.purpose}
            onChange={(purpose) => setDraft({ ...draft, purpose })}
          />
        ) : (
          <div className="flex justify-center">
            <TimePicker value={draft.hour} onValueChange={(hour) => setDraft({ ...draft, hour })} />
          </div>
        )}
        <p className="mt-5 text-center text-body-3 text-fg-tertiary">
          {field === 'hour' ? (
            <>
              오늘은 예정된 시간에 받고,
              <br />
              {nextDate}부터 {displayHour(draft.hour)}에 받아요
            </>
          ) : (
            <>
              {nextDate} {displayHour(preferences.hour)}에 받는 아이디어부터 바뀌어요
            </>
          )}
        </p>
      </div>
      <FormFooter>
        {save.isError && <p role="alert">{save.error.message}</p>}
        <Button
          variant="black"
          disabled={save.isPending || draft[field] === preferences[field]}
          onClick={() =>
            save.mutate(
              { [field]: draft[field] },
              { onSuccess: () => onSaved(changeMessage(field, draft)) },
            )
          }
        >
          변경하기
        </Button>
      </FormFooter>
    </AccountLayout>
  )
}
type SettingsProps = {
  edit?: EditField
  onEdit: (value?: EditField) => void
  onHome: () => void
  onRestartOnboarding?: () => void
  onWithdraw: () => void
  onExit: () => void
}

export function AccountSettings({
  account,
  onTopicChanged,
  ...props
}: SettingsProps & { account: Account; onTopicChanged: () => Promise<void> }) {
  const client = useQueryClient()
  const options = preferencesOptions(account.provider)
  const preferences = useQuery(options)
  if (preferences.isPending)
    return (
      <AccountLayout>
        <p role="status" className="m-auto">
          설정을 불러오는 중이에요.
        </p>
      </AccountLayout>
    )
  if (preferences.isError)
    return (
      <AccountLayout>
        <div className="m-auto grid gap-4 p-5">
          <p role="alert">{preferences.error.message}</p>
          <Button variant="black" onClick={() => void preferences.refetch()}>
            다시 시도
          </Button>
        </div>
      </AccountLayout>
    )
  return (
    <SettingsScreen
      {...props}
      preferences={preferences.data}
      persist={async (changes) => {
        const saved = await saveAccountPreferences(client, changes)
        await client.cancelQueries({ queryKey: options.queryKey })
        client.setQueryData(options.queryKey, saved)
        if (changes.topic !== undefined) await onTopicChanged()
      }}
    />
  )
}

export function SettingsScreen({
  preferences,
  edit,
  onEdit,
  onHome,
  onRestartOnboarding,
  onWithdraw,
  onExit,
  persist,
}: SettingsProps & { preferences: Preferences; persist: Persist }) {
  const [restartOpen, setRestartOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [info, setInfo] = useState<InfoPage | null>(null)
  const [notice, setNotice] = useState('')
  const save = useMutation({ mutationFn: persist, scope: { id: 'update-preferences' } })
  const end = useAccountMutation(signOut)
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 3000)
    return () => clearTimeout(timer)
  }, [notice])
  if (edit)
    return (
      <Editor
        key={edit}
        field={edit}
        preferences={preferences}
        persist={persist}
        onBack={() => onEdit()}
        onSaved={(text) => {
          setNotice(text)
          onEdit()
        }}
      />
    )
  return (
    <AccountLayout>
      <Header title="설정" align="center" onBack={onHome} />
      <section className="px-6 py-3">
        <h2 className="mb-4 text-body-3 text-fg-tertiary">아이디어 받기</h2>
        <Row label="관심 분야" value={topics[preferences.topic]} onClick={() => onEdit('topic')} />
        <Row
          label="관심 유형"
          value={purposes[preferences.purpose]}
          onClick={() => onEdit('purpose')}
        />
        <Row
          label="알림 시간"
          value={displayHour(preferences.hour)}
          onClick={() => onEdit('hour')}
        />
        <div className="flex min-h-14 items-center justify-between text-body-1">
          <span id="push-label">푸시 알림</span>
          <button
            type="button"
            role="switch"
            aria-labelledby="push-label"
            aria-checked={preferences.notifications}
            disabled={save.isPending}
            onClick={() => save.mutate({ notifications: !preferences.notifications })}
            className="group grid min-h-11 min-w-11 place-items-center"
          >
            <span className="flex h-6 w-11 items-center rounded-full bg-gray-300 px-0.5 group-aria-checked:bg-lime">
              <span className="size-5 rounded-full bg-real-white shadow-drop-2 transition-transform group-aria-checked:translate-x-5" />
            </span>
          </button>
        </div>
        {save.isError && (
          <p role="alert" className="text-body-2">
            {save.error.message}
          </p>
        )}
      </section>
      <section className="mt-6 border-t-4 border-line-default px-6 pt-8 pb-6">
        <h2 className="mb-4 text-body-3 text-fg-tertiary">기타</h2>
        {(['의견 보내기', '이용약관', '개인정보처리방침'] as const).map((label) => (
          <Row key={label} label={label} onClick={() => setInfo(label)} />
        ))}
        {onRestartOnboarding && (
          <Row label="온보딩 다시 시작" onClick={() => setRestartOpen(true)} />
        )}
        <button
          className="block min-h-11 text-body-1 text-fg-secondary"
          disabled={end.isPending}
          onClick={() => setLogoutOpen(true)}
        >
          로그아웃
        </button>
        <button
          className="block min-h-11 text-body-3 text-fg-tertiary underline"
          disabled={end.isPending}
          onClick={onWithdraw}
        >
          탈퇴하기
        </button>
        {end.isError && (
          <p role="alert" className="text-body-2">
            {end.error.message}
          </p>
        )}
      </section>
      {notice && (
        <div
          role="status"
          className="fixed inset-x-0 bottom-[calc(2.75rem+env(safe-area-inset-bottom))] mx-auto w-fit max-w-full rounded-lg bg-gray-900 px-4 py-3 text-body-2 text-real-white"
        >
          <span
            aria-hidden="true"
            className="mr-3 inline-grid size-5 place-items-center rounded-full bg-lime text-fg-primary"
          >
            ✓
          </span>
          {notice}
        </div>
      )}
      <InfoDialog page={info} onClose={() => setInfo(null)} />
      {onRestartOnboarding && (
        <ConfirmModal
          open={restartOpen}
          onOpenChange={setRestartOpen}
          title="온보딩을 다시 시작할까요?"
          description="온보딩을 완료하면 보관함에 저장한 아이디어를 모두 삭제해요. 삭제한 아이디어는 복구할 수 없어요."
          confirmLabel="다시 시작"
          onConfirm={onRestartOnboarding}
        />
      )}
      <ConfirmModal
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        title="로그아웃할까요?"
        cancelLabel="취소"
        confirmLabel="로그아웃"
        onConfirm={() => end.mutate(undefined, { onSuccess: onExit })}
      />
    </AccountLayout>
  )
}
