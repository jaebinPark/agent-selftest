// 단위 테스트 실행 확인용. 계산 함수(js/calc.js)를 만들면 calc.test.js로 바꾼다.
const test = require('node:test');
const assert = require('node:assert/strict');

test('단위 테스트 실행 환경', () => {
  assert.equal(1 + 1, 2);
});
