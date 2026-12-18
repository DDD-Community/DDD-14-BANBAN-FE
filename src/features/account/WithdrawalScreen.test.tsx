import { screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import * as api from './api'
import { WithdrawalScreen } from './WithdrawalScreen'
import { isWithdrawalSurvey, withdrawalReasons } from './withdrawal'

it('모든 사유를 선택할 수 있고 기타를 해제하면 입력한 의견을 보내지 않는다', async () => {
  const submit = vi.spyOn(api, 'withdrawAccount').mockResolvedValue(null)
  const done = vi.fn()
  const { user } = renderWithProviders(
    <WithdrawalScreen step="survey" onBack={vi.fn()} onNext={vi.fn()} onComplete={done} />,
  )
  for (const option of screen.getAllByRole('checkbox')) {
    await user.click(option)
    expect(option).toBeChecked()
  }
  const comment = screen.getByRole('textbox', { name: '기타 탈퇴 사유' })
  await user.type(comment, '가'.repeat(101))
  expect(comment).toHaveValue('가'.repeat(100))
  await user.click(screen.getByRole('checkbox', { name: '기타' }))
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: '탈퇴하기' }))
  expect(submit.mock.lastCall?.[0]).toEqual({
    reasons: ['ideas', 'notifications', 'usage', 'alternative'],
    comment: '',
  })
  await waitFor(() => expect(done).toHaveBeenCalledOnce())
})

it('무응답 제출이 실패하면 설문에서 재시도할 수 있다', async () => {
  const submit = vi
    .spyOn(api, 'withdrawAccount')
    .mockRejectedValueOnce(new Error('다시 시도해 주세요.'))
    .mockResolvedValueOnce(null)
  const done = vi.fn()
  const { user } = renderWithProviders(
    <WithdrawalScreen step="survey" onBack={vi.fn()} onNext={vi.fn()} onComplete={done} />,
  )
  const button = screen.getByRole('button', { name: '탈퇴하기' })
  await user.click(button)
  expect(await screen.findByRole('alert')).toHaveTextContent('다시 시도해 주세요.')
  expect(done).not.toHaveBeenCalled()
  await user.click(button)
  await waitFor(() => expect(done).toHaveBeenCalledOnce())
  expect(submit.mock.lastCall?.[0]).toEqual({ reasons: [], comment: '' })
})

it('모의 계정 삭제 전에 설문 선택지와 기타 의견 길이를 검증한다', () => {
  expect(isWithdrawalSurvey({ reasons: [], comment: '' })).toBe(true)
  expect(
    isWithdrawalSurvey({ reasons: Object.keys(withdrawalReasons), comment: '가'.repeat(100) }),
  ).toBe(true)
  for (const invalid of [
    null,
    { reasons: ['invalid'], comment: '' },
    { reasons: ['other', 'other'], comment: '' },
    { reasons: ['ideas'], comment: '의견' },
    { reasons: ['other'], comment: '가'.repeat(101) },
  ])
    expect(isWithdrawalSurvey(invalid)).toBe(false)
})
