import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from '../button/Button'
import { Icon } from '../icon/Icon'
import { BottomSheet, SheetClose, SheetRow } from './BottomSheet'

const meta = {
  title: 'shared/ui/BottomSheet',
  component: BottomSheet,
  // 화면 전체를 덮으므로 Docs 페이지에서는 스토리마다 별도 틀(iframe)에 띄운다
  parameters: { docs: { story: { inline: false, height: '520px' } } },
  args: { open: true, onOpenChange: fn(), title: '참고한 글 3', children: null },
  argTypes: {
    title: { control: 'text' },
    children: { control: false },
  },
  render: function Render(args) {
    const [open, setOpen] = useState(args.open)
    return (
      <>
        <Button fullWidth={false} variant="outline" onClick={() => setOpen(true)}>
          시트 열기
        </Button>
        <BottomSheet
          {...args}
          open={open}
          onOpenChange={(next) => {
            setOpen(next)
            args.onOpenChange(next)
          }}
        />
      </>
    )
  },
} satisfies Meta<typeof BottomSheet>

export default meta
type Story = StoryObj<typeof meta>

const close = (
  <SheetClose asChild>
    <Button variant="tertiary" size="medium">
      닫기
    </Button>
  </SheetClose>
)

/** 상세의 '참고한 글' — 바깥을 누르거나 아래로 내려도 닫힌다 */
export const WithTitle: Story = {
  name: '제목 있음 (참고한 글)',
  args: {
    children: (
      <>
        {['개막 앞두고 달라진 라인업', '올겨울 FA 시장 정리', '팬들이 뽑은 최고의 영입'].map(
          (title) => (
            <SheetRow key={title}>
              <span className="min-w-0 flex-1 truncate">{title}</span>
              <Icon name="chevron-forward" />
            </SheetRow>
          ),
        )}
        {close}
      </>
    ),
  },
}

/** 댓글의 더보기 메뉴 — 시안에 제목이 없어 hideTitle로 스크린 리더에만 알린다 */
export const Menu: Story = {
  name: '제목 없음 (댓글 메뉴)',
  args: {
    title: '댓글 메뉴',
    hideTitle: true,
    children: (
      <>
        <SheetRow>
          <Icon name="siren" className="text-navy" />
          신고하기
        </SheetRow>
        <SheetRow className="text-red">
          <Icon name="block" />
          졸린 수달님 차단하기
        </SheetRow>
        {close}
      </>
    ),
  },
}
