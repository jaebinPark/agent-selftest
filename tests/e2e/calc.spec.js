// SPEC.md 9번 완료 기준 1~7 (화면). 6개 조합(chromium·webkit × 360·390·430)에서 실행된다.
const { test, expect } = require('./fixtures');

async function fill(page, { total, people, tip = '0%', round = '1원' }) {
  await page.locator('#total').fill(String(total));
  await page.locator('#people').fill(String(people));
  // 결과 칸에도 "1원" 같은 글자가 나올 수 있어 입력 영역(#form) 안에서만 찾는다
  const form = page.locator('#form');
  await form.getByText(tip, { exact: true }).click();
  await form.getByText(round, { exact: true }).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('기준 1: 100000원 4명 0% 1원 → 1인당 25,000원, 남는 돈 0원 @smoke', async ({ page }) => {
  await fill(page, { total: 100000, people: 4 });
  await expect(page.locator('#perPerson')).toHaveText('25,000원');
  await expect(page.locator('#leftover')).toHaveText('0원');
  await expect(page.locator('#total')).toHaveValue('100,000');
});

test('기준 2: 100000원 3명 0% 100원 → 1인당 33,400원, 남는 돈 200원', async ({ page }) => {
  await fill(page, { total: 100000, people: 3, round: '100원' });
  await expect(page.locator('#perPerson')).toHaveText('33,400원');
  await expect(page.locator('#leftover')).toHaveText('200원');
});

test('기준 3: 50000원 2명 10% 1,000원 → 55,000원 / 28,000원 / 1,000원', async ({ page }) => {
  await fill(page, { total: 50000, people: 2, tip: '10%', round: '1,000원' });
  await expect(page.locator('#withTip')).toHaveText('55,000원');
  await expect(page.locator('#perPerson')).toHaveText('28,000원');
  await expect(page.locator('#leftover')).toHaveText('1,000원');
});

test('기준 4: 인원 1명·21명이면 인원 안내, 1인당 금액은 숨김', async ({ page }) => {
  for (const people of [1, 21]) {
    await fill(page, { total: 10000, people });
    await expect(page.locator('#message')).toHaveText('인원은 2~20명으로 입력해 주세요');
    await expect(page.locator('#perPerson')).toBeHidden();
  }
});

test('기준 5: 총액이 비었거나 0이면 총액 안내', async ({ page }) => {
  await expect(page.locator('#message')).toHaveText('총액을 입력해 주세요'); // 처음 열었을 때
  await fill(page, { total: 0, people: 4 });
  await expect(page.locator('#message')).toHaveText('총액을 입력해 주세요');
  await expect(page.locator('#perPerson')).toBeHidden();
});

test('기준 9: 총액이 100조 원을 넘으면 상한 안내, 1인당 금액은 숨김', async ({ page }) => {
  await fill(page, { total: '100000000000001', people: 2 });
  await expect(page.locator('#message')).toHaveText('총액은 100조 원 이하로 입력해 주세요');
  await expect(page.locator('#perPerson')).toBeHidden();
  await fill(page, { total: '100000000000000', people: 2 });
  await expect(page.locator('#perPerson')).toHaveText('50,000,000,000,000원');
});

test('가장 긴 결과(100조 원 + 봉사료 10%)에서도 가로 스크롤이 없다', async ({ page }, testInfo) => {
  await fill(page, { total: '100000000000000', people: 3, tip: '10%' });
  await expect(page.locator('#withTip')).toHaveText('110,000,000,000,000원');
  await expect(page.locator('#perPerson')).toHaveText('36,666,666,666,667원');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow, '긴 금액에서도 가로로 넘치면 안 됩니다').toBe(false);
  await page.screenshot({ path: testInfo.outputPath('longest.png'), fullPage: true });
});

test('기준 6: 결과까지 보인 상태에서 가로 스크롤이 없다', async ({ page }, testInfo) => {
  await fill(page, { total: 1234567, people: 7, tip: '5%', round: '1,000원' });
  await expect(page.locator('#perPerson')).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
  await page.screenshot({ path: testInfo.outputPath('result.png'), fullPage: true });
});

test('기준 7: 금액·인원 칸은 숫자 키패드(inputmode=numeric)', async ({ page }) => {
  await expect(page.locator('#total')).toHaveAttribute('inputmode', 'numeric');
  await expect(page.locator('#people')).toHaveAttribute('inputmode', 'numeric');
});

test('총액은 입력하는 동안 세 자리마다 쉼표가 들어간다', async ({ page }) => {
  await page.locator('#total').fill('0012345');
  await expect(page.locator('#total')).toHaveValue('12,345');
});

test('인원 0021을 붙여넣어도 잘리지 않고 21명으로 보아 인원 안내를 보여 준다', async ({ page }) => {
  await page.locator('#total').fill('12000');
  await page.locator('#people').fill('0021');
  await expect(page.locator('#people')).toHaveValue('0021');
  await expect(page.locator('#message')).toHaveText('인원은 2~20명으로 입력해 주세요');
  await expect(page.locator('#perPerson')).toBeHidden();
});

test('13자리 총액을 한 자리씩 쳐도 끝까지 들어가고 붙여넣기와 결과가 같다', async ({ page }) => {
  await page.locator('#total').pressSequentially('1234567890123');
  await expect(page.locator('#total')).toHaveValue('1,234,567,890,123');
  const typed = await page.locator('#perPerson').textContent();
  await page.locator('#total').fill('1234567890123');
  await expect(page.locator('#perPerson')).toHaveText(typed);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow, '긴 금액에서도 가로로 넘치면 안 됩니다').toBe(false);
});

test('인원에 쉼표·공백이 섞이면 인원 안내를 보여 준다', async ({ page }) => {
  await page.locator('#total').fill('12000');
  for (const bad of ['1,2', '1 2']) {
    await page.locator('#people').fill(bad);
    await expect(page.locator('#message')).toHaveText('인원은 2~20명으로 입력해 주세요');
    await expect(page.locator('#perPerson')).toBeHidden();
  }
});

test('음수·소수·글자 섞인 총액은 다른 숫자로 바꾸지 않고 총액 안내를 보여 준다', async ({ page }) => {
  await page.locator('#people').fill('2');
  for (const bad of ['-100', '1.5', '12a3']) {
    await page.locator('#total').fill(bad);
    await expect(page.locator('#total')).toHaveValue(bad);
    await expect(page.locator('#message')).toHaveText('총액을 입력해 주세요');
    await expect(page.locator('#perPerson')).toBeHidden();
  }
});
