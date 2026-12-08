// 모든 테스트 공통: 브라우저 콘솔 오류나 페이지 오류가 나오면 테스트를 실패시킨다.
// 테스트 파일에서는 '@playwright/test' 대신 './fixtures' 에서 test, expect를 가져온다.
const base = require('@playwright/test');

const test = base.test.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push(`console: ${msg.text()}`); });
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    await use(page);
    base.expect(errors, '브라우저 콘솔 오류가 없어야 합니다').toEqual([]);
  },
});

module.exports = { test, expect: base.expect };
