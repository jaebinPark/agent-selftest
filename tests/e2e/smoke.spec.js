// 샘플 테스트. 앱을 만들면서 SPEC.md의 완료 기준마다 테스트를 추가한다.
// @smoke 가 붙은 테스트는 배포 후 실제 사이트에서도 실행된다.
const { test, expect } = require('./fixtures');

test('첫 화면이 열리고 가로 스크롤이 없다 @smoke', async ({ page }, testInfo) => {
  await page.goto('./');
  await expect(page.locator('body')).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow, '휴대폰 화면에서 가로로 넘치면 안 됩니다').toBe(false);
  await page.screenshot({ path: testInfo.outputPath('home.png'), fullPage: true });
});
