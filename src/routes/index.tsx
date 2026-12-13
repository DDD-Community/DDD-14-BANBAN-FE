import { createFileRoute, Link } from '@tanstack/react-router'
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
  return (
    <main className="mx-auto max-w-[480px] px-5 py-6">
      <h1 className="text-head-1">반반</h1>
      <nav aria-label="계정 메뉴" className="mt-4 flex gap-5 text-body-1">
        <Link to="/login">로그인</Link>
        <Link to="/settings">설정</Link>
      </nav>
    </main>
  )
}
