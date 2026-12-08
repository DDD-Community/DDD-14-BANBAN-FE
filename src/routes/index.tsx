import { Navigate, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: '반반' },
      { name: 'description', content: '창업 아이디어를 적은 비용으로 먼저 검증하세요' },
    ],
  }),
  component: HomePage,
})

function HomePage() {
  // UT용 TestFlight 빌드: 스플래시·로그인·온보딩이 붙기 전까지 앱은 바로 홈에서 시작한다
  if (import.meta.env.MODE === 'app') return <Navigate to="/home" replace />

  return (
    <main>
      <h1>반반</h1>
    </main>
  )
}
