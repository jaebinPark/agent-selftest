# 업무일지
최신 기록을 맨 위에 씁니다. 결정·실패한 방법·배포·복구를 한 줄씩. 비밀값은 쓰지 않습니다.

- 2026-12-08 실패: /verify의 `npm ci`가 node_modules를 지우면서 그 안에 설치된 테스트 브라우저(PLAYWRIGHT_BROWSERS_PATH=0)도 지움 → E2E 전부 실패. 사용자가 `npm run browsers` 재실행 필요, verify 절차 수정 검토
- 2026-12-08 계산기 화면·E2E 작성: E2E 54개 통과 (npm ci 전), 단위 11개 통과
- 2026-12-08 결정: GitHub 아이디는 jaebinPark (처음 pyg1986으로 잘못 적음) → 배포 주소 https://jaebinpark.github.io/agent-selftest/, 커밋 이메일은 GitHub noreply 주소
- 2026-12-08 프로젝트 시작 (단순형). 템플릿 복사, @playwright/test 1.65.2, 샘플 테스트 6개 조합 통과
- 2026-12-08 실패: 샌드박스 안에서 테스트 브라우저 다운로드가 90%에서 끊김 → 사용자가 터미널에서 `npm run browsers`로 설치
- 2026-12-08 실패: 샌드박스 안에서 브라우저 실행 불가 (Mach port 차단) → `npm run test:e2e`만 샌드박스 밖 실행으로 결정 (사용자 승인)
- 2026-12-08 결정: Playwright 결과는 test-results/<SHA>/artifacts, 보고서는 test-results/<SHA>/report로 분리 (겹치면 보고서가 스크린샷을 지움)

