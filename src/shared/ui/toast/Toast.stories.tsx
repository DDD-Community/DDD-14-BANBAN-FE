import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../button/Button'
import { Toast } from './Toast'

interface StoryArgs {
  message: string
  duration: number
}

/** 버튼을 누르면 토스트가 화면 아래에 떴다가 사라진다 */
const meta = {
  title: 'shared/ui/Toast',
  args: { message: '보관함에 저장했어요', duration: 3000 },
  argTypes: {
    message: { name: '문구' },
    duration: {
      name: '떠 있는 시간(ms)',
      control: { type: 'range', min: 1000, max: 8000, step: 500 },
    },
  },
  render: function Render({ message, duration }) {
    const [toast, setToast] = useState<string | null>(null)
    return (
      <div className="w-[353px]">
        <Button onClick={() => setToast(message)}>토스트 띄우기</Button>
        <Toast message={toast} duration={duration} onClose={() => setToast(null)} />
      </div>
    )
  },
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: '저장 완료 (피그마 비교)' }
