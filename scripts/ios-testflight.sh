#!/usr/bin/env bash
# iOS 앱을 Release로 아카이브하고 App Store Connect(TestFlight)에 올린다.
#
#   pnpm ios:testflight <빌드 번호>
#
# 인증 방식:
# - 로컬 맥: Xcode > Settings > Accounts에 로그인된 팀 Apple 계정으로 자동 서명·업로드
# - CI(GitHub Actions): APP_STORE_CONNECT_API_KEY_PATH / _ID / _ISSUER_ID 환경 변수가
#   설정되어 있으면 아카이브는 인증서 없이 만들고, 올릴 때 Apple이 관리하는 배포 인증서로 서명.
#   아카이브까지 API 키로 서명하면 빌드할 때마다 개발 인증서가 새로 생겨 계정 한도에 걸린다.
#
# CHECK_ONLY=true면 서명과 앱 권한까지만 확인하고 올리지 않는다.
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
APP_PATH="$ARCHIVE_PATH/Products/Applications/App.app"
ENTITLEMENTS=ios/App/App/App.entitlements
EXPORT_OPTIONS=ios/ExportOptions.plist

plist() { /usr/libexec/PlistBuddy -c "$1" "$2"; }

API_KEY_PATH="${APP_STORE_CONNECT_API_KEY_PATH:-}"
API_KEY_ID="${APP_STORE_CONNECT_API_KEY_ID:-}"
API_ISSUER_ID="${APP_STORE_CONNECT_API_ISSUER_ID:-}"

# 로컬은 Xcode에 로그인된 계정으로, CI는 API 키로 Apple에 접속한다
SIGNING_ARGS=(-allowProvisioningUpdates)
ARCHIVE_ARGS=(-allowProvisioningUpdates)
USE_API_KEY=false

if [[ -n "$API_KEY_PATH" || -n "$API_KEY_ID" || -n "$API_ISSUER_ID" ]]; then
  if [[ -z "$API_KEY_PATH" || -z "$API_KEY_ID" || -z "$API_ISSUER_ID" ]]; then
    echo "APP_STORE_CONNECT_API_KEY_PATH, APP_STORE_CONNECT_API_KEY_ID, APP_STORE_CONNECT_API_ISSUER_ID를 모두 설정해 주세요." >&2
    exit 1
  fi
  if [[ ! -f "$API_KEY_PATH" ]]; then
    echo "API 키 파일을 찾을 수 없습니다: $API_KEY_PATH" >&2
    exit 1
  fi
  USE_API_KEY=true
  ARCHIVE_ARGS=(CODE_SIGNING_ALLOWED=NO)
  SIGNING_ARGS+=(
    # xcodebuild -authenticationKeyPath는 절대 경로만 허용한다
    -authenticationKeyPath "$(cd "$(dirname "$API_KEY_PATH")" && pwd)/$(basename "$API_KEY_PATH")"
    -authenticationKeyID "$API_KEY_ID"
    -authenticationKeyIssuerID "$API_ISSUER_ID"
  )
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
  "${ARCHIVE_ARGS[@]}"

if [[ "$USE_API_KEY" == true ]]; then
  # 내보내기는 아카이브의 서명에 적힌 앱 권한(Apple 로그인 등)만 옮긴다.
  # 인증서가 필요 없는 임시 서명(ad hoc)으로, 개발 인증서로 서명할 때와 같은 권한을 적어 둔다.
  TEAM_ID="$(plist 'Print :teamID' "$EXPORT_OPTIONS")"
  BUNDLE_ID="$(plist 'Print :CFBundleIdentifier' "$APP_PATH/Info.plist")"
  cp "$ENTITLEMENTS" "$BUILD_DIR/App.entitlements"
  plist "Add :application-identifier string $TEAM_ID.$BUNDLE_ID" "$BUILD_DIR/App.entitlements"
  plist "Add :com.apple.developer.team-identifier string $TEAM_ID" "$BUILD_DIR/App.entitlements"
  for framework in "$APP_PATH"/Frameworks/*.framework; do
    codesign --force --sign - "$framework"
  done
  codesign --force --sign - --entitlements "$BUILD_DIR/App.entitlements" "$APP_PATH"
fi

# 권한이 빠진 앱이 올라가지 않게, 올릴 때와 똑같이 서명한 파일을 먼저 만들어 확인한다
CHECK_DIR="$BUILD_DIR/check"
rm -rf "$CHECK_DIR"
cp "$EXPORT_OPTIONS" "$BUILD_DIR/CheckOptions.plist"
plist 'Set :destination export' "$BUILD_DIR/CheckOptions.plist"
xcodebuild -exportArchive \
  -archivePath "$ARCHIVE_PATH" \
  -exportOptionsPlist "$BUILD_DIR/CheckOptions.plist" \
  -exportPath "$CHECK_DIR" \
  "${SIGNING_ARGS[@]}"
unzip -q "$CHECK_DIR"/*.ipa -d "$CHECK_DIR"
SIGNED_ENTITLEMENTS="$(codesign -d --entitlements - --xml "$CHECK_DIR/Payload/App.app")"
for key in application-identifier $(grep -o '<key>[^<]*' "$ENTITLEMENTS" | cut -c6-); do
  if [[ "$SIGNED_ENTITLEMENTS" != *"<key>$key</key>"* ]]; then
    echo "올릴 앱에 권한이 빠져 멈췄습니다: $key" >&2
    echo "Apple Developer > Identifiers에서 앱에 이 기능이 켜져 있는지 확인해 주세요." >&2
    exit 1
  fi
  echo "앱 권한 확인: $key"
done

# 배포용으로 내보낸 앱에서 Firebase 설정과 실제 APNs 서명 환경을 확인한다.
python3 - "$CHECK_DIR/Payload/App.app" "$SIGNED_ENTITLEMENTS" <<'PYTHON'
from pathlib import Path
import plistlib
import sys

app = Path(sys.argv[1])
config = plistlib.loads((app / "GoogleService-Info.plist").read_bytes())
source = plistlib.loads(Path("ios/App/App/GoogleService-Info.plist").read_bytes())
info = plistlib.loads((app / "Info.plist").read_bytes())
if config != source or config.get("BUNDLE_ID") != info["CFBundleIdentifier"]:
    sys.exit("Firebase 설정 또는 앱 번들 ID가 일치하지 않습니다.")
if not config.get("IS_GCM_ENABLED") or not all(config.get(k) for k in ("GOOGLE_APP_ID", "GCM_SENDER_ID", "PROJECT_ID", "API_KEY")):
    sys.exit("Firebase 메시징 설정을 확인하세요.")
if plistlib.loads(sys.argv[2].encode()).get("aps-environment") != "production":
    sys.exit("배포용 APNs 권한이 없습니다.")
print("Firebase plist verified, APNs production")
PYTHON

if [[ "${CHECK_ONLY:-false}" == true ]]; then
  echo "확인 완료: 서명과 앱 권한에 문제가 없습니다. 올리지는 않았습니다."
  exit 0
fi

# ExportOptions.plist의 destination이 upload라서 내보내기와 동시에 App Store Connect로 올라간다
xcodebuild -exportArchive \
  -archivePath "$ARCHIVE_PATH" \
  -exportOptionsPlist "$EXPORT_OPTIONS" \
  -exportPath "$BUILD_DIR/export" \
  "${SIGNING_ARGS[@]}"

echo "업로드 완료: 빌드 $BUILD_NUMBER. App Store Connect에서 처리가 끝나면 TestFlight에 나타납니다."
