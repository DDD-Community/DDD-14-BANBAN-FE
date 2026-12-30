# 프로젝트 작업 규칙

## 테스트 계정 빌드

- `pnpm dev:test`, `pnpm build:app:test`, `pnpm cap:sync:test`, `pnpm ios:testflight:test`는 `VITE_ACCOUNT_DEMO=true`로 기기 내 테스트 계정을 활성화한다. 실제 소셜 인증으로 설명하지 않는다. 기본 배포 빌드에는 이 값을 활성화하지 않는다.
- TestFlight 배포 스크립트는 Xcode 26 이상과 iOS 26 이상 SDK를 빌드 전에 검사한다. 구형 Xcode에서 Capacitor API가 보이지 않는 오류를 패키지 소스 수정이나 검사 우회로 숨기지 않는다. 환경 업데이트 기준은 README의 iOS TestFlight 배포 절을 따른다.

## 푸시 알림 검증

- `pnpm dev:mock`의 예시 알림과 기기 내 테스트 계정의 빈 알림함을 구분한다. 실제 FCM 토큰 등록과 발송은 일반 계정 빌드에서 검증한다. 설정 파일이 없는 빌드 성공만으로 실기기 수신을 확인했다고 보고하지 않는다. 설정과 검증 순서는 README의 알림과 원격 푸시 절을 따른다.

## 실행 기준

- 기술 스택·실행 명령은 `package.json`, Node.js 버전은 `.nvmrc`를 기준으로 한다. 실행·배포 안내는 `README.md`를 확인한다.
- pnpm을 사용하고 의존성은 `--save-exact`로 추가한다. `pnpm-lock.yaml`을 함께 갱신하며 npm/yarn lockfile은 추가하지 않는다.

## 구조와 의존성

- 새 코드는 `routes`(경로·loader·메타데이터·화면 연결), `features/<기능>`(기능 UI·API·로직), `shared`(공통 UI·API·유틸·플랫폼 연동)에 배치한다. 폴더는 필요할 때 만든다.
- 의존 방향은 `routes → features → shared`다. `routes → shared`도 허용한다. `src/styles`는 공통 계층, 나머지 `src` 루트 코드는 앱 초기화 계층이다. features·shared에서 라우트·앱 초기화 계층으로의 역방향 참조는 금지하되 루트 라우트의 `router.tsx` 컨텍스트 타입 참조는 허용한다.
- 기능 간 협력은 라우트 조합 또는 기능 루트의 `index.ts(x)`·`public.ts(x)` 공개 인터페이스로 연결한다. 공개 파일은 필요한 경우에만 만든다. 다른 기능의 내부 구현에 직접 의존하거나 순환 참조하지 않는다.
- 한 기능에서만 쓰는 코드는 해당 기능에 둔다. 실제로 공유하고 기능 의존성을 제거할 수 있을 때 `shared`로 옮긴다.
- 같은 폴더에서는 상대 경로, 폴더 경계를 넘으면 `@/` 경로를 사용한다.

## 스타일

- 스타일은 Tailwind 클래스로 작성하고, 색·글꼴·타이포그래피는 `src/styles/app.css`의 피그마 토큰만 쓴다(`text-head-2`, `bg-lime`, `text-fg-primary` 등). Tailwind 기본 색은 지워 두었으니 토큰에 없는 값이 필요하면 임의 값을 쓰지 말고 디자인을 먼저 확인한다.
- 클래스 합치기는 `@/shared/lib/cn`을 쓴다. variant가 있는 컴포넌트는 `class-variance-authority`로 정의한다.
- 화면을 만들기 전에 `src/shared/ui`에 같은 컴포넌트가 있는지 먼저 확인한다. 동작이 있는 UI(모달·토글 등)는 Radix로 만들고, 아이콘은 `Icon` 목록에 SVG를 추가해 글자 색(currentColor)을 따르게 한다.

## 데이터와 상태

- 서버 데이터는 TanStack Query, 화면 내부 상태와 편집 중인 폼 값은 React state로 관리한다. 공유·복원할 검색·필터·페이지는 검증된 Router search params에 둔다.
- 기능별 요청 함수는 `api.ts`, query key와 `queryOptions`는 `queries.ts`에 둔다. loader와 컴포넌트는 같은 Query 옵션을 재사용한다.
- loader와 Query를 연결할 때는 `pnpm intent load @tanstack/react-router#compositions/router-query`, 프리렌더·클라이언트 초기화를 변경할 때는 `pnpm intent load @tanstack/react-start#react-start`로 설치된 버전의 공식 가이드를 확인한다.
- QueryClient는 기존 `getRouter()` 생성 범위와 루트 Provider를 유지한다. 모듈 전역 싱글턴이나 화면별 QueryClient를 추가하지 않는다.

## 웹 프리렌더와 Capacitor

- Capacitor `registerPlugin()`의 Proxy를 async 함수에서 직접 반환하거나 Promise로 감싸지 않는다. `then`이 네이티브 호출로 해석돼 무한 대기할 수 있으므로 일반 객체의 메서드로 감싸 반환한다.

- 웹은 공개 페이지 프리렌더 + SPA 셸, 앱은 `dist/client/index.html`을 여는 SPA다. `src/routes/spa-shell.tsx`와 웹·앱 빌드 분기를 유지한다. 웹의 미생성 경로 fallback은 `/_shell.html`이다.
- 모듈 최상위·loader·초기 렌더에서 브라우저·네이티브 전용 API를 호출하지 않는다. 브라우저 접근은 effect·이벤트에서, 브라우저 전용 모듈 import는 필요한 시점에 실행한다. 저장된 설정이나 플랫폼별 UI는 마운트 후 반영한다.
- 네이티브 기능은 `shared/platform`에서 플랫폼·플러그인 사용 가능 여부를 확인하고 웹 대체 동작 또는 미지원 처리를 둔다.
- 인증 경로는 프리렌더 대상에서 제외한다. 공개 경로의 loader는 사용자 세션 없이 실행 가능해야 하며, 메타데이터는 라우트 `head`에서 정의한다.
- 웹·앱 빌드는 같은 `dist`를 사용하므로 순차 실행한다. 네이티브 반영에는 앱 빌드를 포함한 `pnpm cap:sync`를 사용한다.
- `VITE_`에는 비밀 값을 넣지 않는다. 환경 변수 추가 시 실제 값 없이 `.env.example`도 갱신한다.

## 생성 파일

- `src/routeTree.gen.ts`는 직접 수정하지 않는다. 라우트 수정 후 개발 서버 또는 빌드로 재생성한다. lockfile은 패키지 명령으로만 갱신한다.
- `dist/`, `.tanstack/`, 네이티브 빌드 결과·동기화된 웹 자산은 직접 수정하거나 커밋하지 않는다. `ios/`, `android/`의 원본 프로젝트 설정은 수정할 수 있다.

## 변경별 검증

- 예시 카드 저장 흐름 E2E는 `mock` 모드의 웹 빌드로 실행한다. 실제 보관함 조회·저장·삭제는 인증 요청·응답 변환 테스트로 별도 검증하고, 기본 웹·앱 빌드도 검증한다.

여러 종류에 해당하면 검증을 함께 수행한다.

| 변경 종류                                    | 실행할 검증                                                     |
| -------------------------------------------- | --------------------------------------------------------------- |
| 일반 코드                                    | `pnpm check`                                                    |
| 기능 로직                                    | `pnpm check` + 관련 테스트                                      |
| 라우팅·빌드 설정·의존성·프리렌더·플랫폼 코드 | `pnpm check` + `pnpm build` → `pnpm build:app`                  |
| Capacitor 네이티브                           | 해당하는 위 검증 + `pnpm cap:sync` 후 변경 플랫폼에서 실행 확인 |

- 테스트 명령은 `package.json`을 기준으로 한다. 단위·컴포넌트 테스트는 대상 파일 옆 `*.test.ts(x)`에 두고 `@/shared/test/render`의 `renderWithProviders`로 렌더한다. E2E는 `e2e/`에 핵심 흐름만 둔다. 공통 UI는 `src/shared/ui/<컴포넌트>/`에 두고 같은 폴더의 `*.stories.tsx`로 피그마 상태별 화면을 확인한다. 기능은 정상·로딩·빈 결과·실패 상태, 로직은 경계값, 버그 수정은 재현 조건을 확인한다. 테스트 환경이 없으면 검증하지 못한 범위를 보고한다.
- E2E는 공개 페이지를 실제 웹 빌드 결과에서, 홈·상세·보관함 흐름을 `pnpm dev:mock` 서버에서 검증한다.
- 각 빌드 직후 웹의 공개 페이지 HTML·`_shell.html`, 앱의 `index.html` 생성을 확인한다.
- `pnpm check`에 모듈 및 기능 폴더 간 런타임 순환 참조 검사가 포함된다. PR 및 `main` 푸시 CI에서는 이어서 `pnpm check:unused`, `pnpm test:imports`, `pnpm test:msw`, `pnpm test`를 실행한다. `pnpm test:e2e`가 웹을 빌드하고 Chromium·모바일 WebKit에서 테스트한 뒤 웹 HTML을 확인하고 앱을 빌드한다.
- 결과에는 변경 내용·검증 결과·미검증 범위를 남긴다. 검사 실패를 규칙 비활성화나 제외 대상 확대로 숨기지 않는다.

## 문서 관리

- 아키텍처·빌드 방식·검증 절차 변경 시 같은 PR에서 이 문서의 관련 규칙을 검토하고 갱신한다.
- AI가 반복해서 잘못 판단한 프로젝트 특화 규칙을 추가한다. 상세 아키텍처·테스트 전략·반복 절차가 길어지면 별도 문서나 Skills로 분리하고 여기서는 필요한 시점과 경로만 안내한다.
