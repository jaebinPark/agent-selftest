// Playwright 설정: Chromium + WebKit × 휴대폰 3개 크기 = 6개 조합
// 결과는 test-results/<SHA 7자리>/에 저장해 검토한 커밋과 연결한다.
// 배포된 실제 사이트 검사: BASE_URL=https://아이디.github.io/저장소/ npx playwright test --grep @smoke
const { defineConfig, devices } = require('@playwright/test');
const { execSync } = require('child_process');

let sha = 'nogit';
try { sha = execSync('git rev-parse --short=7 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch {}

const remote = process.env.BASE_URL;
const baseURL = remote || 'http://localhost:4173/app/';

const sizes = [
  { name: '360', viewport: { width: 360, height: 800 } },
  { name: '390', viewport: { width: 390, height: 844 } },
  { name: '430', viewport: { width: 430, height: 932 } },
];
const engines = [
  { name: 'chromium', device: devices['Pixel 7'] },
  { name: 'webkit', device: devices['iPhone 14'] },
];

module.exports = defineConfig({
  testDir: 'tests/e2e',
  outputDir: `test-results/${sha}/artifacts`,  // 스크린샷·trace (report와 겹치면 report가 지워 버림)
  reporter: [['list'], ['html', { outputFolder: `test-results/${sha}/report`, open: 'never' }]],
  retries: process.env.CI ? 1 : 0,
  use: { baseURL, screenshot: 'on', trace: 'retain-on-failure' },
  projects: engines.flatMap((e) =>
    sizes.map((s) => ({
      name: `${e.name}-${s.name}`,
      use: { ...e.device, viewport: s.viewport },
    }))
  ),
  webServer: remote ? undefined : {
    command: 'npm run build && node scripts/serve.js _site 4173',
    url: 'http://localhost:4173/app/',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
