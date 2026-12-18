#!/usr/bin/env bash
# iOS 앱을 Release로 아카이브하고 App Store Connect(TestFlight)에 올린다.
#
#   pnpm ios:testflight <빌드 번호>
#
# 인증 방식:
# - 로컬 맥: Xcode > Settings > Accounts에 로그인된 팀 Apple 계정으로 자동 서명·업로드
# - CI(GitHub Actions): APP_STORE_CONNECT_API_KEY_PATH / _ID / _ISSUER_ID 환경 변수가
#   설정되어 있으면 App Store Connect API 키로 인증서·프로파일을 받아 서명하고 업로드
#
# 빌드 번호는 같은 버전(MARKETING_VERSION) 안에서 올릴 때마다 1씩 늘린다.
# 마지막으로 올린 번호는 App Store Connect > TestFlight에서 확인한다.
set -euo pipefail

BUILD_NUMBER="${1:-}"
if ! [[ "$BUILD_NUMBER" =~ ^[0-9]+$ ]]; then
  echo "빌드 번호를 숫자로 넣어 주세요. 예: pnpm ios:testflight 2" >&2
  exit 1
fi

cd "$(dirname "$0")/.."

# Capacitor 8의 Swift 바이너리와 App Store Connect 제출에 Xcode 26+가 필요하다.
XCODE_VERSION="$(xcodebuild -version | awk '/^Xcode / { print $2 }')"
XCODE_MAJOR="${XCODE_VERSION%%.*}"
if ! [[ "$XCODE_MAJOR" =~ ^[0-9]+$ ]] || (( XCODE_MAJOR < 26 )); then
  echo "TestFlight 빌드에는 Xcode 26 이상이 필요합니다. 현재: ${XCODE_VERSION:-확인 불가}" >&2
  echo "호환되는 macOS와 Xcode를 설치한 뒤 Xcode > Settings > Locations에서 Command Line Tools를 선택하세요." >&2
  exit 1
fi
IOS_SDK_VERSION="$(xcrun --sdk iphoneos --show-sdk-version)"
IOS_SDK_MAJOR="${IOS_SDK_VERSION%%.*}"
if ! [[ "$IOS_SDK_MAJOR" =~ ^[0-9]+$ ]] || (( IOS_SDK_MAJOR < 26 )); then
  echo "App Store Connect 제출에는 iOS 26 이상 SDK가 필요합니다. 현재: $IOS_SDK_VERSION" >&2
  exit 1
fi

PROJECT=ios/App/App.xcodeproj
BUILD_DIR=ios/App/build
ARCHIVE_PATH="$BUILD_DIR/App.xcarchive"

API_KEY_PATH="${APP_STORE_CONNECT_API_KEY_PATH:-}"
API_KEY_ID="${APP_STORE_CONNECT_API_KEY_ID:-}"
API_ISSUER_ID="${APP_STORE_CONNECT_API_ISSUER_ID:-}"

ARCHIVE_EXTRA_ARGS=()
EXPORT_EXTRA_ARGS=()

if [[ -n "$API_KEY_PATH" || -n "$API_KEY_ID" || -n "$API_ISSUER_ID" ]]; then
  if [[ -z "$API_KEY_PATH" || -z "$API_KEY_ID" || -z "$API_ISSUER_ID" ]]; then
    echo "APP_STORE_CONNECT_API_KEY_PATH, APP_STORE_CONNECT_API_KEY_ID, APP_STORE_CONNECT_API_ISSUER_ID를 모두 설정해 주세요." >&2
    exit 1
  fi
  if [[ ! -f "$API_KEY_PATH" ]]; then
    echo "API 키 파일을 찾을 수 없습니다: $API_KEY_PATH" >&2
    exit 1
  fi
  # xcodebuild -authenticationKeyPath는 절대 경로만 허용한다
  API_KEY_ABS_PATH="$(cd "$(dirname "$API_KEY_PATH")" && pwd)/$(basename "$API_KEY_PATH")"
  # 아카이브도 API 키로 서명해야 App.entitlements(Apple 로그인 등)가 앱에 들어간다.
  # 서명 없이 아카이브하면 내보내기 단계에서 entitlement가 빠진 채 올라갈 수 있다.
  AUTH_ARGS=(
    -authenticationKeyPath "$API_KEY_ABS_PATH"
    -authenticationKeyID "$API_KEY_ID"
    -authenticationKeyIssuerID "$API_ISSUER_ID"
  )
  ARCHIVE_EXTRA_ARGS=(-allowProvisioningUpdates "${AUTH_ARGS[@]}")
  EXPORT_EXTRA_ARGS=("${AUTH_ARGS[@]}")
else
  ARCHIVE_EXTRA_ARGS=(-allowProvisioningUpdates)
fi

# 웹 앱을 SPA 셸로 빌드해서 iOS 프로젝트에 복사한다
pnpm build:app
pnpm exec cap sync ios

xcodebuild archive \
  -project "$PROJECT" \
  -scheme App \
  -configuration Release \
  -destination 'generic/platform=iOS' \
  -archivePath "$ARCHIVE_PATH" \
  CURRENT_PROJECT_VERSION="$BUILD_NUMBER" \
  "${ARCHIVE_EXTRA_ARGS[@]}"

# ExportOptions.plist의 destination이 upload라서 내보내기와 동시에 App Store Connect로 올라간다
xcodebuild -exportArchive \
  -archivePath "$ARCHIVE_PATH" \
  -exportOptionsPlist ios/ExportOptions.plist \
  -exportPath "$BUILD_DIR/export" \
  -allowProvisioningUpdates \
  "${EXPORT_EXTRA_ARGS[@]}"

echo "업로드 완료: 빌드 $BUILD_NUMBER. App Store Connect에서 처리가 끝나면 TestFlight에 나타납니다."
