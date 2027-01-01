import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'
import { Button } from '@/shared/ui/button/Button'
import { CheckCircle } from '@/shared/ui/check-circle/CheckCircle'
import { Header } from '@/shared/ui/header/Header'
import { Icon } from '@/shared/ui/icon/Icon'
import { ConfirmModal, Modal, ModalClose, ModalContent } from '@/shared/ui/modal/Modal'
import { AccountLayout, FormFooter } from './AccountLayout'
import { TopicField, PurposeField } from './PreferenceFields'
import { TimePicker } from './TimePicker'
import { displayHour, type Account, type Preferences } from './model'
import { signOut } from './api'
import {
  nicknameOptions,
  preferencesOptions,
  saveAccountNickname,
  saveAccountPreferences,
  useAccountMutation,
} from './queries'
import { InfoDialog } from './InfoDialog'
import { useInfoPage } from './useInfoPage'
import { NotificationPermissionBanner, enableNotifications } from './NotificationPermissionBanner'
import { NicknameEditor } from './NicknameEditor'
import { changeMessage, nextDeliveryDate, editLabels, type EditField } from './settings-copy'

type Persist = (changes: Partial<Preferences>) => Promise<void>

function animateTimeNotice(node: HTMLDivElement | null) {
  if (!node?.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const animation = node.animate(
    [{ transform: 'translateY(calc(100% + 42px))' }, { transform: 'translateY(0)' }],
    {
      duration: 400,
      easing: 'cubic-bezier(0.2, 1.5, 0.4, 1)',
    },
  )
  return () => animation.cancel()
}

function Row({
  label,
  value,
  logout = false,
  onClick,
}: {
  label: string
  logout?: boolean
  value?: ReactNode
  onClick?: () => void
}) {
  return (
    <button
      className="flex min-h-14 w-full items-center justify-between gap-2 text-left text-body-1"
      type="button"
      disabled={!onClick}
      onClick={onClick}
    >
      <span className={logout ? 'text-fg-secondary' : undefined}>{label}</span>
      <span className="flex items-center gap-2 text-body-2 text-fg-tertiary">
        {value}
        {onClick && !logout && <Icon name="chevron-forward" className="text-gray-300" />}
      </span>
    </button>
  )
}
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-real-white px-4 py-3">
      <h2 className="mb-1 text-body-2 text-fg-tertiary">{title}</h2>
      {children}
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
      <div className="space-y-1">
        <p className="text-head-3">{label}</p>
        <p className="text-body-3-r text-fg-tertiary">{description}</p>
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
        <span className="flex h-8 w-[52px] items-center rounded-full bg-gray-300 px-[3px] group-aria-checked:bg-lime">
          <span className="size-[26px] rounded-full bg-real-white shadow-drop-2 transition-transform group-aria-checked:translate-x-5" />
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
          <TopicField
            value={draft.topic ?? null}
            onChange={(topic) => setDraft({ ...draft, topic })}
          />
        ) : (
          <PurposeField
            value={draft.purpose ?? null}
            onChange={(purpose) => setDraft({ ...draft, purpose })}
          />
        )}
        <p className="mt-5 text-center text-body-3 text-fg-tertiary">
          {import.meta.env.MODE === 'app' && import.meta.env.VITE_ACCOUNT_DEMO !== 'true' ? (
            '이 선택은 현재 기기에서 로그아웃할 때까지 유지돼요.'
          ) : (
            <>
              {nextDate} {displayHour(preferences.hour)}에 받는 아이디어부터 바뀌어요
            </>
          )}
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
  onWithdraw: () => void
  onExit: () => void
}

function SkeletonRow({ toggle = false }: { toggle?: boolean }) {
  return (
    <div
      aria-hidden
      className="flex min-h-14 items-center justify-between py-2 motion-safe:animate-pulse"
    >
      <div className="grid gap-2">
        <span className="h-4 w-20 rounded bg-gray-150" />
        {toggle && <span className="h-3 w-40 rounded bg-gray-100" />}
      </div>
      {toggle ? (
        <span className="h-8 w-[52px] rounded-full bg-gray-150" />
      ) : (
        <span className="h-4 w-14 rounded bg-gray-100" />
      )}
    </div>
  )
}

export function SettingsSkeleton({ onHome }: Pick<SettingsProps, 'onHome'>) {
  return (
    <AccountLayout className="bg-white">
      <Header title="설정" align="center" backIcon="close" onBack={onHome} />
      <div role="status" aria-label="설정 불러오는 중" className="grid gap-3 px-5 pt-4 pb-6">
        <Section title="알림 설정">
          <SkeletonRow toggle />
          <SkeletonRow />
          <SkeletonRow toggle />
        </Section>
        <Section title="프로필">
          <SkeletonRow />
        </Section>
        <Section title="기타">
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
        </Section>
      </div>
    </AccountLayout>
  )
}

export function AccountSettings({
  account,
  onTopicChanged,
  onNicknameChanged,
  ...props
}: SettingsProps & {
  account: Account
  onTopicChanged: () => Promise<void>
  onNicknameChanged: (nickname: string) => Promise<void>
}) {
  const client = useQueryClient()
  const options = preferencesOptions(account.provider)
  const preferences = useQuery(options)
  const nickname = useQuery(nicknameOptions(account.provider))
  if (preferences.isPending) return <SettingsSkeleton onHome={props.onHome} />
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
      persistNickname={async (value) => {
        const saved = await saveAccountNickname(client, account.provider, value)
        await onNicknameChanged(saved)
      }}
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
  onWithdraw,
  onExit,
  persist,
  nickname,
  onRetryNickname,
  persistNickname,
}: SettingsProps & {
  preferences: Preferences
  persist: Persist
  nickname?: string
  onRetryNickname?: () => void
  persistNickname: (value: string) => Promise<void>
}) {
  const client = useQueryClient()
  const [logoutOpen, setLogoutOpen] = useState(false)
  const { info, openInfo, closeInfo } = useInfoPage()
  const [notice, setNotice] = useState<{ text: string; field: EditField | 'nickname' } | null>(null)
  const [editingNickname, setEditingNickname] = useState(false)
  const save = useMutation({
    mutationFn: async (changes: Partial<Preferences>) => {
      if (changes.notifications || changes.replyNotifications) await enableNotifications(client)
      await persist(changes)
    },
    scope: { id: 'update-preferences' },
  })
  const end = useAccountMutation(signOut)
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 3000)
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
        setNotice({ text, field: edit })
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
          setNotice({ text: '닉네임을 변경했어요', field: 'nickname' })
        }}
      />
    )

  return (
    <AccountLayout className="bg-white">
      <Header title="설정" align="center" backIcon="close" onBack={onHome} />
      <div className="grid gap-3 px-5 pt-4 pb-6">
        <NotificationPermissionBanner />
        <Section title="알림 설정">
          <NotificationSwitch
            label="새 아이디어 알림"
            description="오늘의 뜰각이 올라오면 알려드려요"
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
            description="내 댓글에 답글이 달리면 알려드려요"
            checked={preferences.replyNotifications ?? false}
            disabled={save.isPending}
            onClick={() => save.mutate({ replyNotifications: !preferences.replyNotifications })}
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
            value={
              nickname ??
              (onRetryNickname ? (
                '다시 시도'
              ) : (
                <span
                  role="status"
                  aria-label="닉네임 불러오는 중"
                  className="h-4 w-20 rounded bg-gray-150 motion-safe:animate-pulse"
                />
              ))
            }
            onClick={nickname !== undefined ? () => setEditingNickname(true) : onRetryNickname}
          />
        </Section>
        <Section title="기타">
          {(['의견 보내기', '이용약관', '개인정보처리방침'] as const).map((label) => (
            <Row key={label} label={label} onClick={() => openInfo(label)} />
          ))}
          <Row
            logout
            label="로그아웃"
            onClick={end.isPending ? undefined : () => setLogoutOpen(true)}
          />
          {end.isError && (
            <p role="alert" className="py-2 text-body-2">
              {end.error.message}
            </p>
          )}
        </Section>
        <button
          type="button"
          className="min-h-11 justify-self-start px-4 text-body-3 text-fg-tertiary underline"
          disabled={end.isPending}
          onClick={onWithdraw}
        >
          탈퇴하기
        </button>
      </div>
      {editor}
      {notice?.field === 'hour' ? (
        <div
          key={notice.text}
          ref={animateTimeNotice}
          role="status"
          className="pointer-events-none fixed inset-x-0 bottom-[42px] z-50 mx-auto flex h-[54px] w-fit max-w-full items-center gap-2 rounded-2xl bg-black pr-6 pl-5 text-head-3 text-fg-white"
        >
          <CheckCircle checked size={20} />
          {notice.text}
        </div>
      ) : (
        notice && (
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
            {notice.text}
          </div>
        )
      )}
      <InfoDialog page={info} onClose={closeInfo} />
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
