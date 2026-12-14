# PR CI 검증 결과

확인일: 2026-12-12 · [PR #14](https://github.com/DDD-Community/DDD-14-BANBAN-FE/pull/14)

- `pnpm/setup`에서 pnpm을 준비한 뒤 `actions/setup-node`의 `cache: pnpm`과 `pnpm-lock.yaml` 키로 저장소를 캐시하도록 변경했다. Node는 `.nvmrc`, pnpm은 `package.json`을 따른다.
- 실제 PR에 임시 미사용 변수를 추가해 `no-unused-vars` 오류로 `pnpm check`와 `verify`가 실패함을 확인했다. [실패 실행](https://github.com/DDD-Community/DDD-14-BANBAN-FE/actions/runs/48926222628)
- 임시 파일을 제거한 뒤 모든 검사와 웹·앱 순차 빌드, 각 HTML 확인 및 캐시 저장이 성공했다. [성공 실행](https://github.com/DDD-Community/DDD-14-BANBAN-FE/actions/runs/48926559458)
- 로컬에서도 `pnpm check`, `pnpm check:unused`, import 테스트 26개, MSW 테스트 2개, 웹·앱 빌드와 HTML 검증이 통과했다.

`main`은 보호되지 않았고 필수 검사도 없다. 현재 계정에는 브랜치 보호 설정 권한이 없어 적용하지 못했다. 저장소 관리자가 Settings → Branches → Add classic branch protection rule에서 `main`을 지정하고, Require status checks to pass before merging에서 `verify`를 선택해야 한다. 브랜치 직접 푸시도 막으려면 Require a pull request before merging을 함께 적용한다.

변경은 draft PR에 있으며 아직 `main`에 병합하지 않았다.
