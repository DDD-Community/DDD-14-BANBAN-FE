import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'
import { Button } from '@/shared/ui/button/Button'
import { Header } from '@/shared/ui/header/Header'
import { Icon } from '@/shared/ui/icon/Icon'
import { ConfirmModal, Modal, ModalClose, ModalContent } from '@/shared/ui/modal/Modal'
import { AccountLayout, FormFooter } from './AccountLayout'
import { TopicField, PurposeField } from './PreferenceFields'
import { TimePicker } from './TimePicker'
import { topics, purposes, displayHour, type Account, type Preferences } from './model'
import { signOut } from './api'
import {
  nicknameOptions,
  preferencesOptions,
  saveAccountNickname,
  saveAccountPreferences,
  useAccountMutation,
} from './queries'
import { InfoDialog, type InfoPage } from './InfoDialog'
import { mockAccountMode } from './session-device'
import { NicknameEditor } from './NicknameEditor'
import { changeMessage, nextDeliveryDate, editLabels, type EditField } from './settings-copy'

type Persist = (changes: Partial<Preferences>) => Promise<void>

function Row({ label, value, onClick }: { label: string; value?: string; onClick?: () => void }) {
  return (
    <button
      className="flex min-h-14 w-full items-center justify-between gap-2 text-left text-body-1"
      type="button"
      disabled={!onClick}
      onClick={onClick}
    >
      {label}
      <span className="flex items-center gap-2 text-fg-tertiary">
        {value}
        {onClick && <Icon name="chevron-right-small" />}
      </span>
    </button>
  )
}
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl bg-real-white px-4 py-3">
      <h2 className="mb-1 text-head-3 text-fg-primary">{title}</h2>
      <div className="divide-y divide-line-default">{children}</div>
    </section>
  )
}

function NotificationSwitch({
  label,
  description,
  checked,
  disabled,
  onClick,
}: {
  label: string
  description: string
  checked: boolean
  disabled?: boolean
  onClick: () => void
}) {
  return (
    <div className="flex min-h-14 items-center justify-between gap-3 py-2">
      <div>
        <p className="text-body-1">{label}</p>
        <p className="text-body-3 text-fg-tertiary">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-label={label}
        aria-checked={checked}
        disabled={disabled}
        onClick={onClick}
        className="group grid min-h-11 min-w-11 shrink-0 place-items-center"
      >
        <span className="flex h-6 w-11 items-center rounded-full bg-gray-300 px-0.5 group-aria-checked:bg-lime">
          <span className="size-5 rounded-full bg-real-white shadow-drop-2 transition-transform group-aria-checked:translate-x-5" />
        </span>
      </button>
    </div>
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
  const changed = draft[field] !== preferences[field]
  const submit = (
    <Button
      variant="black"
      disabled={save.isPending || !changed}
      onClick={() =>
        save.mutate(
          { [field]: draft[field] },
          { onSuccess: () => onSaved(changeMessage(field, draft)) },
        )
      }
    >
      변경하기
    </Button>
  )
  const error = save.isError && <p role="alert">{save.error.message}</p>
  if (field === 'hour')
    return (
      <Modal
        open
        onOpenChange={(open) => {
          if (!open && !save.isPending) onBack()
        }}
      >
        <ModalContent
          title={
            <>
              <span
                aria-hidden
                className="absolute top-2 left-1/2 h-1 w-9 -translate-x-1/2 rounded-full bg-gray-200"
              />
              <span className="block text-left text-head-3">알림 시간 변경</span>
            </>
          }
          className="top-auto bottom-0 max-h-[90dvh] w-full max-w-[480px] translate-y-0 gap-3 overflow-y-auto rounded-none rounded-t-3xl pt-8 pb-[max(2rem,env(safe-area-inset-bottom))] motion-safe:transition-transform motion-safe:duration-200 motion-safe:starting:translate-y-full"
        >
          <div className="flex justify-center">
            <TimePicker
              value={draft.hour}
              onValueChange={(hour) => setDraft({ ...draft, hour })}
              className="border-transparent"
            />
          </div>
          <div className="min-h-10">
            {changed && (
              <p className="text-center text-body-3 text-fg-tertiary">
                오늘은 예정된 시간에 받고,
                <br />
                {nextDate}부터 {displayHour(draft.hour)}에 받아요
              </p>
            )}
          </div>
          {error}
          {submit}
          <ModalClose asChild>
            <button
              type="button"
              disabled={save.isPending}
              className="sr-only focus-visible:not-sr-only"
            >
              알림 시간 변경 닫기
            </button>
          </ModalClose>
        </ModalContent>
      </Modal>
    )

  return (
    <AccountLayout>
      <Header title={editLabels[field] + ' 변경'} align="center" onBack={onBack} />
      <div className="mt-2 px-5">
        {field === 'topic' ? (
          <TopicField value={draft.topic} onChange={(topic) => setDraft({ ...draft, topic })} />
        ) : (
          <PurposeField
            value={draft.purpose}
            onChange={(purpose) => setDraft({ ...draft, purpose })}
          />
        )}
        <p className="mt-5 text-center text-body-3 text-fg-tertiary">
          {nextDate} {displayHour(preferences.hour)}에 받는 아이디어부터 바뀌어요
        </p>
      </div>
      <FormFooter>
        {error}
        {submit}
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
  const nickname = useQuery(nicknameOptions(account.provider))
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
      nickname={nickname.data}
      onRetryNickname={nickname.isError ? () => void nickname.refetch() : undefined}
      persistNickname={(value) => saveAccountNickname(client, account.provider, value)}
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
  nickname,
  onRetryNickname,
  persistNickname,
  preview = mockAccountMode(),
}: SettingsProps & {
  preferences: Preferences
  persist: Persist
  nickname?: string
  onRetryNickname?: () => void
  persistNickname: (value: string) => Promise<void>
  preview?: boolean
}) {
  const [restartOpen, setRestartOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [info, setInfo] = useState<InfoPage | null>(null)
  const [notice, setNotice] = useState('')
  const [editingNickname, setEditingNickname] = useState(false)
  const [replyAlerts, setReplyAlerts] = useState(false)
  const save = useMutation({ mutationFn: persist, scope: { id: 'update-preferences' } })
  const end = useAccountMutation(signOut)
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 3000)
    return () => clearTimeout(timer)
  }, [notice])
  const editor = edit && (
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
  if (edit && edit !== 'hour') return editor
  if (editingNickname && nickname !== undefined)
    return (
      <NicknameEditor
        nickname={nickname}
        onBack={() => setEditingNickname(false)}
        persist={persistNickname}
        onSaved={() => {
          setEditingNickname(false)
          setNotice('닉네임을 변경했어요')
        }}
      />
    )

  return (
    <AccountLayout className="bg-line-default">
      <Header title="설정" align="center" backIcon="close" onBack={onHome} />
      <div className="grid gap-3 px-5 pt-4 pb-6">
        <Section title="알림 설정">
          <NotificationSwitch
            label="새 아이디어 알림"
            description="새로운 아이디어가 도착하면 알려드려요."
            checked={preferences.notifications}
            disabled={save.isPending}
            onClick={() => save.mutate({ notifications: !preferences.notifications })}
          />
          <Row
            label="알림 시간"
            value={displayHour(preferences.hour)}
            onClick={() => onEdit('hour')}
          />
          <NotificationSwitch
            label="답글 알림"
            description={
              preview ? '내 댓글에 답글이 달리면 알려드려요.' : '답글 알림을 준비 중이에요.'
            }
            checked={replyAlerts}
            disabled={!preview}
            onClick={() => setReplyAlerts((enabled) => !enabled)}
          />
          {save.isError && (
            <p role="alert" className="py-2 text-body-2">
              {save.error.message}
            </p>
          )}
        </Section>
        <Section title="프로필">
          <Row
            label="닉네임"
            value={nickname ?? (onRetryNickname ? '다시 시도' : '불러오는 중')}
            onClick={nickname !== undefined ? () => setEditingNickname(true) : onRetryNickname}
          />
        </Section>
        <Section title="기타">
          {(['의견 보내기', '이용약관', '개인정보처리방침'] as const).map((label) => (
            <Row key={label} label={label} onClick={() => setInfo(label)} />
          ))}
          <Row label="로그아웃" onClick={end.isPending ? undefined : () => setLogoutOpen(true)} />
          {end.isError && (
            <p role="alert" className="py-2 text-body-2">
              {end.error.message}
            </p>
          )}
        </Section>
        <Section title="아이디어 설정">
          <Row
            label="관심 분야"
            value={topics[preferences.topic]}
            onClick={() => onEdit('topic')}
          />
          <Row
            label="관심 유형"
            value={purposes[preferences.purpose]}
            onClick={() => onEdit('purpose')}
          />
          {onRestartOnboarding && (
            <Row label="온보딩 다시 시작" onClick={() => setRestartOpen(true)} />
          )}
        </Section>
        <button
          type="button"
          className="min-h-11 justify-self-center text-body-3 text-fg-tertiary underline"
          disabled={end.isPending}
          onClick={onWithdraw}
        >
          탈퇴하기
        </button>
      </div>
      {editor}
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
