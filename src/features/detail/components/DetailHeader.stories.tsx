import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { ViewMode } from '@/shared/ui/view-toggle/ViewToggle'
import { DetailHeader } from './DetailHeader'

const meta = {
  title: 'features/detail/DetailHeader',
  component: DetailHeader,
  args: {
    viewMode: 'spread',
    onViewModeChange: fn(),
    onBack: fn(),
    saved: false,
    onToggleSave: fn(),
    onShare: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[393px] bg-theme-dev-ai">
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [viewMode, setViewMode] = useState<ViewMode>(args.viewMode)
    const [saved, setSaved] = useState(args.saved)
    return (
      <DetailHeader
        {...args}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        saved={saved}
        onToggleSave={() => setSaved((value) => !value)}
      />
    )
  },
} satisfies Meta<typeof DetailHeader>

export default meta
type Story = StoryObj<typeof meta>

/** 피그마 Header=상세 */
export const Default: Story = { name: '기본' }
export const Saved: Story = { name: '저장됨', args: { saved: true } }
