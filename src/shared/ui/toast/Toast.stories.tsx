import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../button/Button'
import { Toast } from './Toast'

interface StoryArgs {
  message: string
  failed: boolean
  duration: number
  action?: { label: string; onClick: () => void }
}

/** 버튼을 누르면 토스트가 화면 아래에 떴다가 사라진다 */
const meta = {
  title: 'shared/ui/Toast',
  args: { message: '보관함에 저장했어요', failed: false, duration: 1500 },
  argTypes: {
    message: { name: '문구' },
    failed: { name: '실패' },
    duration: {
      name: '떠 있는 시간(ms)',
      control: { type: 'range', min: 1000, max: 8000, step: 500 },
    },
  },
  render: function Render({ message, failed, duration, action }) {
    const [toast, setToast] = useState<string | null>(null)
    return (
      <div className="w-[353px]">
        <Button onClick={() => setToast(message)}>토스트 띄우기</Button>
        <Toast
          message={toast}
          failed={failed}
          duration={duration}
          action={action && { ...action, onClick: () => setToast(null) }}
          onClose={() => setToast(null)}
        />
      </div>
    )
  },
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: '저장 완료 (피그마 비교)' }

/** 실패는 완료 체크 없이 문구만 보여 준다. 시안이 없어 임시로 정했다 */
export const Failed: Story = {
  name: '실패 안내',
  args: { message: '보관함에 저장하지 못했어요', failed: true },
}

/** 상세에서 저장한 직후. '취소'를 누를 수 있게 3.5초 떠 있다 */
export const WithAction: Story = {
  name: '취소 버튼',
  args: { duration: 3500, action: { label: '취소', onClick: () => {} } },
}
