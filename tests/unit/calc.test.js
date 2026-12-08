// SPEC.md 9번 완료 기준 8: 계산 함수 단위 테스트
const test = require('node:test');
const assert = require('node:assert/strict');
const { calculate, parseAmount, parseCount, ERR_TOTAL, ERR_TOTAL_MAX, ERR_PEOPLE } = require('../../js/calc.js');

const base = { tipPercent: 0, roundUnit: 1 };

test('기준 1: 100000원 4명 0% 1원 → 1인당 25000, 남는 돈 0', () => {
  assert.deepEqual(calculate({ ...base, total: 100000, people: 4 }),
    { ok: true, withTip: 100000, perPerson: 25000, leftover: 0 });
});

test('기준 2: 100000원 3명 0% 100원 → 1인당 33400, 남는 돈 200', () => {
  assert.deepEqual(calculate({ total: 100000, people: 3, tipPercent: 0, roundUnit: 100 }),
    { ok: true, withTip: 100000, perPerson: 33400, leftover: 200 });
});

test('기준 3: 50000원 2명 10% 1000원 → 봉사료 포함 55000, 1인당 28000, 남는 돈 1000', () => {
  assert.deepEqual(calculate({ total: 50000, people: 2, tipPercent: 10, roundUnit: 1000 }),
    { ok: true, withTip: 55000, perPerson: 28000, leftover: 1000 });
});

test('5% 봉사료는 원 단위 반올림', () => {
  // 33333 × 5% = 1666.65 → 1667
  assert.equal(calculate({ total: 33333, people: 2, tipPercent: 5, roundUnit: 1 }).withTip, 35000);
});

test('경계값: 인원 2명과 20명은 계산된다', () => {
  assert.equal(calculate({ ...base, total: 10000, people: 2 }).perPerson, 5000);
  assert.equal(calculate({ ...base, total: 10000, people: 20 }).perPerson, 500);
});

test('경계값: 총액 1원 → 1인당 1원, 남는 돈은 인원-1', () => {
  assert.deepEqual(calculate({ ...base, total: 1, people: 3 }),
    { ok: true, withTip: 1, perPerson: 1, leftover: 2 });
});

test('기준 4: 인원 1명·21명은 인원 오류', () => {
  assert.deepEqual(calculate({ ...base, total: 10000, people: 1 }), { ok: false, error: ERR_PEOPLE });
  assert.deepEqual(calculate({ ...base, total: 10000, people: 21 }), { ok: false, error: ERR_PEOPLE });
  assert.equal(calculate({ ...base, total: 10000, people: NaN }).error, ERR_PEOPLE);
  assert.equal(calculate({ ...base, total: 10000, people: 2.5 }).error, ERR_PEOPLE);
});

test('기준 5: 총액이 비었거나 0 이하·숫자 아님이면 총액 오류', () => {
  for (const total of [NaN, 0, -100, 1.5]) {
    assert.deepEqual(calculate({ ...base, total, people: 4 }), { ok: false, error: ERR_TOTAL });
  }
});

test('기준 8·9: 총액 상한 100조 원까지 정확히 계산, 넘으면 상한 안내', () => {
  // 100조 + 10% = 110조, 3명·1,000원 올림 → 36,666,666,667,000원, 남는 돈 1,000원 (손으로 계산한 값)
  assert.deepEqual(calculate({ total: 1e14, people: 3, tipPercent: 10, roundUnit: 1000 }),
    { ok: true, withTip: 110000000000000, perPerson: 36666666667000, leftover: 1000 });
  assert.deepEqual(calculate({ ...base, total: 1e14 + 1, people: 2 }), { ok: false, error: ERR_TOTAL_MAX });
  assert.equal(calculate({ ...base, total: 9007199254740990, people: 2 }).error, ERR_TOTAL_MAX);
  assert.equal(calculate({ ...base, total: parseAmount('12345678901234567890'), people: 2 }).error, ERR_TOTAL_MAX);
  assert.equal(calculate({ ...base, total: parseAmount('9'.repeat(400)), people: 2 }).error, ERR_TOTAL_MAX); // Infinity
});

test('총액과 인원이 모두 잘못되면 총액 오류를 먼저 보여 준다', () => {
  assert.equal(calculate({ ...base, total: 0, people: 1 }).error, ERR_TOTAL);
});

test('parseAmount: 쉼표·공백 허용, 숫자 아니면 NaN', () => {
  assert.equal(parseAmount('100,000'), 100000);
  assert.equal(parseAmount(' 25 000 '), 25000);
  assert.ok(Number.isNaN(parseAmount('')));
  assert.ok(Number.isNaN(parseAmount('12a')));
  assert.ok(Number.isNaN(parseAmount('-5')));
  assert.ok(Number.isNaN(parseAmount('1.5')));
});

test('parseCount: 인원은 숫자만, 쉼표·중간 공백이 섞이면 NaN', () => {
  assert.equal(parseCount('12'), 12);
  assert.equal(parseCount(' 4 '), 4);
  assert.ok(Number.isNaN(parseCount('1,2')));
  assert.ok(Number.isNaN(parseCount('1 2')));
  assert.ok(Number.isNaN(parseCount('')));
});

test('지원하지 않는 봉사료·올림 단위는 프로그램 오류로 처리', () => {
  assert.throws(() => calculate({ total: 1000, people: 2, tipPercent: 7, roundUnit: 1 }));
  assert.throws(() => calculate({ total: 1000, people: 2, tipPercent: 0, roundUnit: 10 }));
});
