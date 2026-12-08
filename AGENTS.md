# 더치페이 계산기 (agent-selftest)
한 줄 요약: 총액·인원·봉사료·올림 단위를 넣으면 1인당 금액과 남는 돈을 보여 주는 한 화면 웹앱. 개인 AI 에이전트 파이프라인 연습용 저장소.

## 기술과 배포
- 기술: 단순형 HTML·CSS·JS (빌드 도구 없음). 계산은 `js/calc.js`, 화면은 `js/app.js`
- 배포: GitHub Actions → GitHub Pages: https://jaebinpark.github.io/agent-selftest/

## 명령어
- 설치: npm ci
- 개발 서버: npm run build && npm run serve  (http://localhost:4173/app/ — Pages 하위 경로를 흉내 냄)
- 테스트: npm run test:unit (단위), npm run test:e2e (E2E, Claude는 정확히 이 형태로 — 샌드박스 밖에서 실행됨)
- 배포 사이트 확인: npm run test:e2e:remote   빌드: npm run build
- 테스트 브라우저 설치 (사용자가 터미널에서): npm run browsers
- 비밀값 검사: npm run secret-scan   용량 검사: npm run check-sizes

## 역할
- 파일을 고치는 것은 Claude Code만 한다. 다른 AI는 검토만 한다.

## 완료 기준
- SPEC.md의 완료 기준. 테스트·빌드 통과, 휴대폰 크기 화면 확인, 콘솔 오류 없음.

## 수정 금지 (사용자 승인 없이)
- .env, .github/workflows/, .claude/, package-lock.json의 수동 편집

## 보안
- 비밀값은 코드·문서·로그에 쓰지 않는다. 브라우저 코드에 API 키를 넣지 않는다.
- 경로는 Pages 하위 경로(/agent-selftest/)에서도 동작하도록 상대 경로로 쓴다. (`/css/style.css` ✗, `css/style.css` ○)
- 사용자 입력은 textContent로만 화면에 넣는다 (innerHTML 금지).

## 검토 기준 (검토 AI용)
- 버그·SPEC 누락·보안·기존 기능 손상·테스트 없는 완료 기준만. 스타일 지적은 하지 않는다.

## 주의할 점 (코드만 봐서는 모르는 것)
- 연습용 저장소라 설계서 17번 시험용 가짜 비밀값(FAKE_KEY=test-1234 등)을 일부러 넣는 커밋이 생길 수 있다. 실제 키는 절대 쓰지 않는다.
