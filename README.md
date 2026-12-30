# 반반 (BANBAN) FE

## 전체 화면 로컬 테스트

기본 앱은 로그인 세션으로 보관함을 조회하고, 서버 아이디어를 저장하거나 선택한 카드를 삭제합니다. 서버 식별자가 없는 예시 카드는 실제 보관함에 저장할 수 없습니다. `dev:test`·테스트 앱 빌드·mock 모드는 기존 예시 보관함을 사용합니다. 예시 카드 저장 흐름의 E2E는 `pnpm build --mode mock` 결과를 사용하며, 기본 웹·앱 빌드 검증은 별도로 실행합니다.

통합 브랜치 `local-testflight`에서 실행합니다.

- 웹: `pnpm dev:test` → 표시된 주소에서 로그인 → 온보딩 → 홈 → 카드뉴스 → 보관함·설정을 확인합니다.
- iOS 시뮬레이터/기기: `pnpm cap:sync:test` 후 `pnpm exec cap open ios`, Xcode에서 기기를 골라 실행합니다.
- TestFlight: `pnpm ios:testflight:test <새 빌드 번호>` (Apple 계정·서명 필요). 이 명령은 실제 업로드합니다.

테스트 모드는 실제 카카오·Apple 인증 없이 기기 내 테스트 계정을 사용합니다. 로그아웃 후 같은 제공자로 로그인하면 온보딩을 건너뛰고, 회원 탈퇴하면 해당 제공자의 설정이 초기화됩니다. 이 모드에서는 기기 표시 권한을 요청할 수 있고 알림함은 빈 상태로 시작합니다. 실제 푸시 토큰은 서버에 등록하지 않습니다. 홈·보관함은 예시 데이터이며 저장 목록은 앱을 다시 시작하면 초기화됩니다.

기본 앱 빌드는 테스트 계정을 활성화하지 않습니다. `.env.local`에서 `VITE_ACCOUNT_DEMO`를 활성화하면 기본 빌드에도 적용되므로 테스트 전용 명령을 사용하세요. iOS 빌드에는 Xcode 26 이상이 필요합니다.

예비 1인 창업자가 아이디어를 적은 비용으로 먼저 검증하고, 자금으로 버틸 수 있는 기간을 계산하고, 부족한 자금을 지원사업과 연결해 주는 서비스의 프론트엔드입니다.

웹과 iOS·Android 앱을 하나의 코드로 만듭니다.

## 기술 스택

| 영역            | 기술                    | 버전               |
| --------------- | ----------------------- | ------------------ |
| 런타임          | Node.js                 | 26 LTS             |
| 패키지 매니저   | pnpm                    | 12.23.0            |
| UI              | React                   | 19.3.1             |
| 빌드            | Vite                    | 8.3.8              |
| 언어            | TypeScript              | 6.0.3              |
| 라우팅·프리렌더 | TanStack Router / Start | 1.170.46 / 1.169.7 |
| 서버 상태       | TanStack Query          | 5.108.4            |
| 앱              | Capacitor               | 8.6.2              |

버전은 모두 정확히 고정(exact)합니다. TypeScript를 7이 아닌 6.0으로 둔 이유는 typescript-eslint가 아직 `<6.1`만 지원하기 때문입니다.

## 시작하기

```bash
nvm install && nvm use      # .nvmrc → Node 26
npm i -g pnpm@12            # Node 25+에는 Corepack이 포함되지 않음
pnpm install
cp .env.example .env.local
pnpm dev
```

## 스크립트

| 명령                              | 설명                                                   |
| --------------------------------- | ------------------------------------------------------ |
| `pnpm dev`                        | 개발 서버                                              |
| `pnpm dev:mock`                   | 브라우저에서 MSW를 활성화한 개발 서버                  |
| `pnpm build`                      | 웹 빌드 (공개 페이지 프리렌더 포함)                    |
| `pnpm build:app`                  | 앱용 SPA 셸 빌드                                       |
| `pnpm preview`                    | 웹 빌드 결과 미리보기                                  |
| `pnpm typecheck`                  | 타입 검사                                              |
| `pnpm lint`                       | TypeScript·React Hooks·접근성·TanStack Query 규칙 검사 |
| `pnpm lint:fix`                   | 자동 수정 가능한 ESLint 오류 수정                      |
| `pnpm test`                       | 단위·컴포넌트 테스트 (Vitest)                          |
| `pnpm test:watch`                 | 파일 저장할 때마다 테스트 다시 실행                    |
| `pnpm test:coverage`              | `features/**/lib` 커버리지 측정                        |
| `pnpm test:e2e`                   | 웹 빌드와 MSW 개발 서버에서 E2E 테스트                 |
| `pnpm test:e2e:ui`                | E2E를 브라우저 UI로 보면서 실행                        |
| `pnpm test:imports`               | import 의존성 규칙의 허용·차단 회귀 테스트             |
| `pnpm test:msw`                   | Mock API의 성공·실패 상태와 JSON 응답 검사             |
| `pnpm check:cycles`               | 모듈·기능 사이의 런타임 순환 참조 검사                 |
| `pnpm check:unused`               | Knip으로 미사용 파일·export·의존성 검사                |
| `pnpm storybook`                  | 공통 컴포넌트 Storybook (http://localhost:6006)        |
| `pnpm build-storybook`            | Storybook 정적 빌드 (`storybook-static/`)              |
| `pnpm format`                     | Prettier 포맷 적용                                     |
| `pnpm format:check`               | 포맷 검사                                              |
| `pnpm check`                      | 타입·ESLint·순환 참조·포맷 전체 검사                   |
| `pnpm cap:sync`                   | 앱 빌드 후 iOS·Android 프로젝트에 반영                 |
| `pnpm cap:ios`                    | 동기화 후 Xcode 열기                                   |
| `pnpm cap:android`                | 동기화 후 Android Studio 열기                          |
| `pnpm ios:testflight <빌드 번호>` | iOS 앱을 아카이브해서 TestFlight에 업로드              |

## 계정 화면 미리보기

`pnpm dev:mock`을 실행한 뒤 `/login`에서 카카오 또는 Apple 모의 계정을 선택합니다. 새 계정은 첫 알림 수신 여부를 선택하면 홈으로 이동합니다. 홈의 **설정**에서 알림과 닉네임을 변경하거나 로그아웃·탈퇴를 확인할 수 있습니다. 개발용 세션은 탭 단위로, 선택한 값은 이 브라우저에서 모의 계정별로 보관합니다.

`pnpm storybook`의 **features → account → 화면**에서 개별 상태를 확인할 수 있습니다. `pnpm test:e2e`는 웹 빌드와 mock 개발 서버를 각각 띄워 홈 프리렌더와 계정 흐름을 검증합니다.

## Mock API 개발

`pnpm dev:mock`을 실행하고 터미널에 표시된 로컬 주소에서 홈을 엽니다. 브라우저 개발자 도구 콘솔에서 아래 코드를 실행하면 검증용 엔드포인트의 두 응답을 확인할 수 있습니다.

```js
for (const path of ['/__mock/health', '/__mock/health?scenario=error']) {
  const response = await fetch(path)
  console.log(response.status, await response.json())
}
// 200 { status: 'ok' }
// 503 { error: 'MOCK_UNAVAILABLE' }
```

이 경로는 API 명세 확정 전 MSW 동작을 확인하는 용도입니다. 브라우저와 `pnpm test:msw`는 [같은 핸들러](./src/shared/mocks/handlers.ts)를 사용합니다. 브라우저 모킹은 로컬 mock 모드에서만 활성화됩니다. SSR의 loader나 터미널의 `curl` 요청은 브라우저 서비스 워커를 거치지 않습니다.

## 홈·상세·보관함 API

- 로컬에서 실제 API를 쓸 때는 `pnpm dev`를 실행합니다. Vite가 `/api/v1` 요청을 `VITE_API_BASE_URL`로 전달합니다. 기본 주소는 뜰각 Railway의 HTTPS 백엔드입니다.
- 홈은 서버가 수집하는 [Trending Now 분야 ID](https://serpapi.com/google-trends-trending-now-categories)를 사용합니다. 쇼핑·패션은 Beauty & Fashion(2)을 사용하며, 운영 매핑은 `VITE_INTEREST_CATEGORY_IDS` JSON 객체로 재정의할 수 있습니다.
- iOS에서는 로그인·설정·홈·북마크가 같은 Keychain 세션을 복원합니다. 설정은 변경한 필드만 PATCH합니다. `pnpm dev:mock`에서는 MSW로 신규 가입, 기존 회원 로그인, 토큰 만료 후 재시도를 검증합니다.
- 웹에서 네이티브 로그인 없이 실제 API를 점검할 때는 `.env.local`에 `API_DEV_ACCESS_TOKEN`을 두고 localhost에서 진행합니다. Vite 프록시가 요청에 Bearer 헤더를 추가합니다. 이 토큰이 만료되면 개발 서버를 종료하고 값을 갱신한 뒤 다시 시작합니다.
- 배포 웹과 Capacitor에서 실제 API를 사용하려면 백엔드가 해당 Origin의 CORS 사전 요청과 Bearer 헤더를 허용해야 합니다.

## 알림과 원격 푸시

- [운영 Swagger](https://ddd-14-banban-be-production.up.railway.app/swagger-ui/index.html)의 `/api/v1/notifications`, `/notifications/unread-count`, `/notifications/{notificationId}/read`로 목록, 빨간 점, 읽음을 처리합니다. 새 아이디어와 답글 수신 여부, 시간은 `/users/me/preferences`에 저장합니다. 운영 API에 없는 관심 분야와 유형은 현재 기기의 로그인 세션에만 저장되며 로그아웃하면 지워집니다.
- `pnpm dev:mock`에서 예시 알림 두 개를 열어 이동과 읽음 처리를 확인합니다. `pnpm test`는 네이티브 수신과 탭을 모의 실행합니다. 브라우저와 테스트 계정에서는 원격 푸시를 등록하지 않습니다.
- iOS는 [Firebase 콘솔](https://console.firebase.google.com/)에서 백엔드와 같은 프로젝트의 Apple 앱 `com.ddd.banban`을 선택합니다. 등록된 앱이 없으면 해당 번들 ID로 추가합니다. 프로젝트 설정 → 일반 → 내 앱에서 받은 `GoogleService-Info.plist`를 `ios/App/App/GoogleService-Info.plist`로 두세요. 파일이 없으면 원격 푸시 없이 빌드됩니다.
- Apple Developer에서 해당 App ID의 Push Notifications를 활성화합니다. Firebase 프로젝트 설정 → 클라우드 메시징에서 APNs 인증 키 연결을 확인합니다. 연결이 없을 때만 팀 관리자가 APNs용 키와 키 ID, 팀 ID를 등록합니다. TestFlight는 프로덕션 APNs를 사용합니다. 백엔드에서도 같은 프로젝트의 FCM 발송을 활성화해야 합니다. [Firebase iOS 설정 안내](https://firebase.google.com/docs/cloud-messaging/ios/first-message)
- Android 설정 파일 위치는 `android/app/google-services.json`입니다. 현재 실제 소셜 로그인과 계정 세션은 iOS에서 지원합니다. Firebase 클라이언트 설정 파일, APNs 개인 키와 백엔드 서비스 계정 키를 커밋하지 마세요.
- `pnpm cap:sync` 후 실제 계정으로 iPhone에 로그인해 권한을 허용합니다. `/users/me/device-tokens`에 FCM 토큰이 등록되는지, 권한 해제 후 앱 복귀와 로그아웃 시 등록이 삭제되는지 확인합니다. 앱 사용 중에는 5초간 표시되는 배너와 닫기, 백그라운드와 종료 상태에서는 시스템 알림 탭을 확인합니다.
- 발송 데이터에는 `type`, `notificationId`, `date`(KST 기준 YYYY-MM-DD)가 필요합니다. `DAILY_IDEA`는 홈에서 알림 날짜를 열고 최근 3일 목록에 없으면 최신 아이디어를 보여 줍니다. `REPLY`는 `categoryId`, `rank`, `commentId`도 받아 해당 답글을 펼칩니다. FCM의 data 값은 문자열입니다.

## 폴더 구조와 개발 규칙

새 코드는 다음 책임에 따라 배치합니다. `features/`, `shared/`는 실제 코드가 필요할 때 생성합니다.

```text
src/
├── routes/          # 경로·loader·메타데이터·화면 연결
├── features/<기능>/ # 기능별 UI·API·Query·로직
├── shared/          # 여러 기능에서 사용하는 UI·API·유틸·플랫폼 연동
├── router.tsx       # Router·QueryClient 생성과 컨텍스트
└── routeTree.gen.ts # 자동 생성 파일
```

기본 의존 방향은 `routes → features → shared`이며, `routes → shared`도 허용합니다. 한 기능에서만 쓰는 코드는 해당 feature에 둡니다.

상세 import 규칙, 상태 관리, 웹·앱 주의사항과 변경별 검증 기준은 [AGENTS.md](./AGENTS.md)를 따릅니다.

## 코드 품질

- ESLint 설정은 `eslint.config.mjs`, 포맷 설정은 `.prettierrc.json`에서 관리합니다.
- ESLint는 타입 기반 검사와 React Hooks·접근성·TanStack Query 권장 규칙을 적용합니다.
- import 의존성도 검사합니다. `shared → features/routes/앱 초기화 코드`, `features → routes/앱 초기화 코드`는 금지하고, 다른 feature는 기능 루트의 `index.ts(x)`·`public.ts(x)`를 통해서만 참조합니다. `src` 아래에서 routes·features·shared·styles에 속하지 않는 코드는 앱 초기화 계층으로 분류합니다. alias와 상대 경로, 타입 import·재내보내기·문자열 리터럴 동적 import에 적용합니다.
- dependency-cruiser는 `src`의 모듈과 `features/<기능>` 폴더 사이의 런타임 순환 참조를 검사합니다. 공개 인터페이스에 어떤 코드를 노출할지는 리뷰에서 확인합니다.
- Prettier는 세미콜론 없이 작은따옴표, 들여쓰기 2칸, 줄 길이 100을 사용합니다.
- 자동 생성 라우트, 빌드 결과, iOS·Android 프로젝트는 검사와 포맷에서 제외합니다.
- 변경 후 `pnpm check`로 확인합니다.

## iOS TestFlight 배포

로컬 맥 또는 GitHub Actions에서 올릴 수 있습니다.

### GitHub Actions에서 배포 (팀원 공용)

Apple 계정에 로그인하지 않아도 팀원 누구나 GitHub에서 TestFlight에 올릴 수 있습니다.

1. 저장소 **Actions** 탭 → **iOS TestFlight** → **Run workflow**
2. 배포할 브랜치(UT는 `local-testflight`)와 `build_number`(TestFlight 마지막 빌드 번호 + 1)를 입력합니다. 테스트 계정 모드 빌드가 필요하면 `demo_account`를 켭니다.
3. 업로드 처리가 끝나면 App Store Connect > TestFlight에서 테스터 그룹에 빌드를 추가합니다.

서명은 이렇게 동작합니다.

- 아카이브는 인증서 없이 만들고, 올릴 때 Apple이 관리하는 배포 인증서로 서명합니다. 빌드해도 Apple 계정에 개발 인증서가 늘지 않습니다.
- 올리기 전에 `App.entitlements`의 앱 권한(Apple 로그인 등)이 빠지지 않았는지 확인하고, 빠졌으면 올리지 않고 멈춥니다. 권한을 추가할 때는 Apple Developer > Identifiers에서 앱에 그 기능이 켜져 있어야 합니다.
- 서명 설정이나 앱 권한을 바꿨다면 `check_only`를 켜고 먼저 실행합니다. 올리지 않고 서명과 앱 권한만 확인합니다.

Repository Secrets ([워크플로](./.github/workflows/ios-testflight.yml)):

- `APP_STORE_CONNECT_API_KEY_ID`, `APP_STORE_CONNECT_API_ISSUER_ID`: App Store Connect > 사용자 및 액세스 > 통합 > App Store Connect API의 팀 키 정보
- `APP_STORE_CONNECT_API_PRIVATE_KEY`: 내려받은 `.p8` 파일의 전체 내용
- `KAKAO_NATIVE_APP_KEY`: 카카오 네이티브 앱 키. 빌드할 때 `Config.local.xcconfig`를 만들어 넣습니다.

- `GOOGLE_SERVICE_INFO_PLIST_BASE64`는 원격 푸시를 사용하는 경우에만 등록합니다. macOS에서 `base64 -i ios/App/App/GoogleService-Info.plist | pbcopy`로 복사한 내용을 사용합니다.

Repository Variables:

- `VITE_API_BASE_URL`: 앱이 호출할 백엔드 기본 주소

### 로컬 맥에서 배포

Xcode > Settings > Accounts에 팀 Apple 계정이 로그인되어 있어야 합니다.

Xcode 26 이상과 iOS 26 이상 SDK가 필요하며, 배포 스크립트가 빌드 전에 검사합니다. Xcode 26은 macOS 15.6 이상에서 실행됩니다. Xcode 16의 Swift 컴파일러에서는 Capacitor 바이너리의 일부 API가 노출되지 않아 알림 플러그인에서 `getArray`·`coerceDictionaryToJSObject` 컴파일 오류가 발생할 수 있습니다. 패키지 코드를 수정하는 대신 macOS·Xcode를 업데이트하고 Xcode > Settings > Locations에서 새 Command Line Tools를 선택하세요.

- [Capacitor 8 개발 환경](https://capacitorjs.com/docs/v8/getting-started/environment-setup)
- [Apple Xcode 시스템 요구사항](https://developer.apple.com/xcode/system-requirements)
- [App Store Connect SDK 요구사항](https://developer.apple.com/support/upcoming-requirements/requirement-20260428a/)

```bash
pnpm ios:testflight 2   # 2 = 이번 빌드 번호
```

- 웹 앱을 `pnpm build:app`으로 빌드하고 `cap sync ios`로 복사한 뒤, Release로 아카이브해서 App Store Connect에 바로 올립니다.
- 빌드 번호는 같은 버전(`MARKETING_VERSION`) 안에서 올릴 때마다 1씩 늘립니다. 마지막 번호는 App Store Connect > TestFlight에서 확인합니다.
- 서명은 Xcode 자동 서명을 사용합니다. 팀 ID는 `ios/App/App.xcodeproj`와 `ios/ExportOptions.plist`에 있습니다.
- 앱은 표준 HTTPS 외의 암호화를 쓰지 않으므로 `Info.plist`에 `ITSAppUsesNonExemptEncryption = false`를 두어, 업로드할 때마다 수출 규정 질문에 답하지 않아도 되게 했습니다. 자체 암호화 기능을 넣으면 이 값을 다시 확인해야 합니다.
- 업로드 후 처리가 끝나면 TestFlight에서 테스터 그룹에 빌드를 추가합니다.

## AI 개발 도구

- **TanStack Intent** — `pnpm intent list`로 설치된 TanStack 패키지의 공식 스킬을 찾습니다. loader와 Query를 함께 다루는 작업에서는 `pnpm intent load @tanstack/react-router#compositions/router-query`를 실행합니다.
- **Chrome DevTools MCP** — Chrome이 설치된 환경에서 Codex로 이 저장소를 신뢰하고 열면 프로젝트의 `chrome-devtools` 설정을 사용할 수 있습니다. 웹 성능을 측정할 때는 `pnpm build` 후 `pnpm preview`를 실행하고, Codex에 “미리보기 URL을 열어 새로고침 트레이스를 기록하고 LCP에 가장 오래 걸린 구간을 알려줘”라고 요청합니다. 별도의 임시 Chrome 프로필을 사용합니다. [프로젝트 MCP 설정](./.codex/config.toml)

## CI

PR을 열거나 갱신할 때, 또는 `main`에 푸시할 때 GitHub Actions의 `verify` 작업이 실행됩니다. 검사에 실패하면 해당 실행의 단계별 로그에서 원인을 확인할 수 있습니다. [워크플로 설정](./.github/workflows/ci.yml)

1. `.nvmrc`의 Node.js와 `package.json`의 pnpm 버전으로 `pnpm install --frozen-lockfile`을 실행합니다.
2. `pnpm check`로 타입·ESLint·순환 참조·포맷을 검사합니다. `pnpm check:unused`, `pnpm test:imports`, `pnpm test:msw`에 이어 `pnpm test`로 Vitest 단위·컴포넌트 테스트를 실행합니다.
3. Chromium과 WebKit을 설치하고 `pnpm test:e2e`를 실행합니다. Playwright가 웹을 빌드하고 두 브라우저에서 테스트한 뒤, CI가 해당 빌드의 `dist/client/index.html`과 `dist/client/_shell.html`을 확인합니다.
4. 같은 `dist`를 쓰는 `pnpm build:app`을 이어서 실행하고, 앱의 `index.html`이 생성되고 웹 전용 `_shell.html`이 남지 않았는지 확인합니다.

같은 PR이나 브랜치에 새 커밋이 올라오면 진행 중인 이전 실행을 취소합니다. 실행 제한 시간은 15분입니다.

**권장 병합 조건** — 첫 CI 실행이 성공하면 GitHub의 `main` 브랜치 보호 규칙에서 `verify`를 필수 상태 검사로 지정합니다.

## 테스트

| 종류     | 도구                     | 위치                      | 대상                                           |
| -------- | ------------------------ | ------------------------- | ---------------------------------------------- |
| 단위     | Vitest                   | 대상 파일 옆 `*.test.ts`  | `features/*/lib`의 계산·변환 함수              |
| 컴포넌트 | Vitest + Testing Library | 대상 파일 옆 `*.test.tsx` | 상태별 화면(로딩·에러·빈 목록), 입력·클릭 결과 |
| E2E      | Playwright               | `e2e/*.spec.ts`           | 핵심 사용자 흐름만                             |

- 컴포넌트는 `@/shared/test/render`의 `renderWithProviders`로 렌더합니다. 앱과 같은 QueryClient Provider로 감싸고, 클릭·입력용 `user`도 같이 돌려줍니다.
- 요소는 사용자가 보는 기준(`getByRole`, `getByLabelText`, `getByText`)으로 찾습니다. class나 test id는 마지막 수단입니다.
- 테스트 이름은 한국어로 "무엇을 하면 무엇이 된다" 형태로 씁니다.
- E2E는 개발 서버가 아니라 실제 웹 빌드 결과(`pnpm build` → `vite preview`)로 실행해서 프리렌더 HTML까지 확인합니다. Chromium과 모바일 Safari(WebKit) 두 환경에서 돕니다.
- 처음 E2E를 실행하기 전에 브라우저를 한 번 설치합니다: `pnpm exec playwright install chromium webkit`
- 커버리지는 전체 %를 목표로 두지 않고 `features/**/lib`만 측정합니다.

## 공통 컴포넌트와 Storybook

피그마 디자인 시스템의 공통 컴포넌트는 `src/shared/ui`에서 관리하고, Storybook으로 상태와 동작을 확인합니다. 다른 프로젝트에서 재사용할 필요가 생기면 그때 별도 패키지로 분리합니다.

- 컴포넌트는 `src/shared/ui/<컴포넌트>/`에 두고, 같은 폴더에 `<컴포넌트>.stories.tsx`를 둡니다.
- 스타일은 Tailwind CSS v4로 작성합니다. 피그마 색·타이포그래피 토큰은 `src/styles/app.css`에 있습니다.
- 카드뉴스는 카테고리마다 템플릿이 달라 `src/features/cardnews/themes/`에 테마별로 둡니다. 같은 `CardNews` 데이터를 테마가 각자 그립니다.
- 카드뉴스·상세 전용 글꼴은 `src/styles/fonts`에 둡니다. 출처와 라이선스는 `src/styles/fonts/LICENSES.md`에 있고, 온글잎·잘난체는 파일 수정이 금지라 공식 배포 파일을 그대로 씁니다.
- 피그마의 상태(기본·hover·disabled·loading·error 등)마다 스토리를 만들어 디자인과 비교합니다.
- 클릭·입력 같은 동작은 스토리의 `play` 함수로, 접근성은 Accessibility 패널로 확인합니다.
- `pnpm storybook`으로 개발 서버를 켜면 MCP 주소는 `http://localhost:6006/mcp`입니다. 연결한 AI 도구에서 등록된 컴포넌트와 스토리 문서를 조회할 수 있습니다.
- 작성 규칙은 Storybook의 「소개」 문서(`.storybook/Introduction.mdx`)에도 있습니다.
- Storybook은 `vite.config.ts`를 읽되 TanStack Start 플러그인(프리렌더·SSR용)은 빼고 실행합니다.

## 빌드 방식

같은 코드를 두 가지로 빌드합니다.

|                      | `pnpm build` (web)                                             | `pnpm build:app` (app)                |
| -------------------- | -------------------------------------------------------------- | ------------------------------------- |
| 목적                 | 검색엔진이 내용을 바로 읽도록                                  | Capacitor WebView가 열 `index.html`   |
| 결과 (`dist/client`) | 공개 페이지별 완성된 HTML + `_shell.html`                      | SPA 셸 `index.html` 하나              |
| 배포                 | 정적 호스팅, 프리렌더하지 않은 경로는 `/_shell.html`로 rewrite | `cap sync`로 네이티브 프로젝트에 복사 |

- 새 공개 페이지는 링크로 연결되어 있으면 웹 빌드 때 자동으로 프리렌더됩니다.
- `src/routes/spa-shell.tsx`는 `_shell.html`을 만들기 위한 빈 라우트입니다. 지우지 마세요.

## 네이티브 개발 환경

|         | 요구 사항                                                          |
| ------- | ------------------------------------------------------------------ |
| iOS     | macOS, Xcode 26 이상, iOS 15 이상 (Swift Package Manager)          |
| Android | Android Studio Otter(2025.2.1) 이상, JDK 21, minSdk 24 / target 36 |

## 환경 변수

- `VITE_`로 시작하는 값은 브라우저 번들에 그대로 들어갑니다. 비밀 키를 넣지 마세요.
- `.env.example`만 커밋하고 실제 값은 `.env.local`에 둡니다.

## 참고

- pnpm 12는 공개된 지 24시간이 안 된 버전을 설치하지 않습니다. 막 나온 버전을 쓰면 `pnpm-workspace.yaml`의 `minimumReleaseAgeExclude`에 자동으로 추가됩니다.
- `src/routeTree.gen.ts`는 라우트 파일에서 자동 생성됩니다. 직접 수정하지 마세요.

## iOS 카카오 로그인

실제 카카오 로그인은 iOS 네이티브 SDK(2.30.0)를 사용합니다. 실제 소셜 로그인은 iOS에서 지원합니다. 테스트 계정 전용 명령은 기존 기기 내 데모 계정을 사용하며 카카오 서버에 로그인하지 않습니다.

1. `ios/App/App/Config.local.xcconfig.example`을 같은 폴더의 `Config.local.xcconfig`로 복사합니다.
2. `KAKAO_NATIVE_APP_KEY = YOUR_NATIVE_APP_KEY`의 오른쪽을 카카오 **네이티브 앱 키**로 교체합니다. `kakao` 접두어는 붙이지 않습니다. 이 로컬 파일은 Git에서 제외됩니다. Debug·Release가 같은 설정을 읽고 URL Scheme도 자동으로 구성합니다.
3. `.env.local`의 `VITE_API_BASE_URL`을 사용할 백엔드 기본 주소로 설정합니다. 운영 서버는 `https://ddd-14-banban-be-production.up.railway.app`입니다. 클라이언트 시크릿·Admin 키를 넣지 않습니다.
4. 카카오 Developers에서 같은 앱의 iOS Bundle ID(`com.ddd.banban`), 카카오 로그인, OpenID Connect를 설정합니다. 백엔드의 ID 토큰 audience 허용 값이 이 네이티브 앱 키와 일치해야 합니다.
5. `pnpm cap:ios`로 동기화한 후 Xcode 26 이상에서 실행합니다. 실제 카카오 인증 테스트에는 `:test` 명령을 사용하지 않습니다. TestFlight는 `pnpm ios:testflight <새 빌드 번호>`로 올립니다.

카카오톡 설치 시 카카오톡 로그인, 미설치 시 카카오계정 로그인을 사용합니다. 취소·실패는 화면에 표시됩니다. `/api/v1/auth/login`이 `USER_NOT_REGISTERED`를 반환하면 ID 토큰을 메모리에 유지하고 기존 온보딩 완료 시 `/api/v1/auth/register`에 전달합니다. 가입 전 앱이 종료되거나 ID 토큰이 만료되면 다시 로그인해야 합니다.

서비스 토큰은 iOS Keychain에 저장합니다. 앱 재실행 시 서버에서 설정을 조회하고, 액세스 토큰이 만료되면 동시에 실패한 요청이 한 번의 재발급 결과를 공유합니다. 설정 수정과 로그아웃은 실제 API를 사용합니다. Swagger에 계정 탈퇴 API가 없으므로 실제 계정 탈퇴는 지원하지 않습니다. 네이티브 변경 후에는 카카오톡 설치·미설치, 로그인 취소, 신규 가입, 재실행, 로그아웃을 실기기에서 확인해야 합니다.

## iOS Apple 로그인

Apple Developer의 Identifiers에서 앱의 Bundle ID(`com.ddd.banban`)에 **Sign in with Apple**을 활성화합니다. 배포 프로비저닝 프로파일은 해당 기능을 포함해야 합니다. Xcode가 서명을 자동 관리한다면 팀 계정의 권한으로 프로파일을 갱신합니다.

서버가 Apple ID 토큰을 검증할 때 같은 Bundle ID를 audience로 허용해야 합니다. 앱은 `provider: APPLE`과 ID 토큰을 기존 로그인·가입 API에 전달합니다. 실제 인증 확인에는 기본 앱 빌드를 사용합니다.
