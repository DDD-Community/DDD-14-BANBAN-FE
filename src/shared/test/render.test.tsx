import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { createTestQueryClient, renderWithProviders } from './render'

function Greeting() {
  const { data, isPending, isError } = useQuery({
    queryKey: ['greeting'],
    queryFn: () => Promise.resolve('안녕하세요'),
  })

  if (isPending) return <p>불러오는 중</p>
  if (isError) return <p>불러오지 못했어요</p>
  return <p>{data}</p>
}

function FailingGreeting() {
  const { isError } = useQuery({
    queryKey: ['failing'],
    queryFn: () => Promise.reject(new Error('network')),
  })

  return <p>{isError ? '불러오지 못했어요' : '불러오는 중'}</p>
}

function Counter() {
  const [count, setCount] = useState(0)
  return (
    <button type="button" onClick={() => setCount((c) => c + 1)}>
      {count}번 눌림
    </button>
  )
}

describe('renderWithProviders', () => {
  it('Query 데이터를 불러오면 화면에 보여준다', async () => {
    renderWithProviders(<Greeting />)

    expect(screen.getByText('불러오는 중')).toBeInTheDocument()
    expect(await screen.findByText('안녕하세요')).toBeInTheDocument()
  })

  it('요청이 실패하면 재시도 없이 바로 에러 상태가 된다', async () => {
    renderWithProviders(<FailingGreeting />)

    expect(await screen.findByText('불러오지 못했어요')).toBeInTheDocument()
  })

  it('버튼을 누르면 사용자 입력이 반영된다', async () => {
    const { user } = renderWithProviders(<Counter />)

    await user.click(screen.getByRole('button', { name: '0번 눌림' }))

    expect(screen.getByRole('button', { name: '1번 눌림' })).toBeInTheDocument()
  })

  it('미리 데이터를 넣어 둔 QueryClient를 넘기면 요청 없이 바로 보여준다', () => {
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(['greeting'], '미리 넣은 인사')

    renderWithProviders(<Greeting />, { queryClient })

    expect(screen.getByText('미리 넣은 인사')).toBeInTheDocument()
  })
})
