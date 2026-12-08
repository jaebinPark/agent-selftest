// 더치페이 계산 (화면과 분리된 순수 함수 — tests/unit/calc.test.js에서 검사)
// 브라우저에서는 window.DutchCalc, Node에서는 require('./js/calc.js')로 쓴다.
(function (root) {
  'use strict';

  var TIP_OPTIONS = [0, 5, 10];        // 봉사료 %
  var ROUND_OPTIONS = [1, 100, 1000];  // 올림 단위 (원)
  var MIN_PEOPLE = 2;
  var MAX_PEOPLE = 20;
  // 총액 상한 100조 원: 봉사료·올림까지 더해도 계산 중간값이 안전한 정수 범위(약 9천조) 안에 있도록
  var MAX_TOTAL = 1e14;

  var ERR_TOTAL = '총액을 입력해 주세요';
  var ERR_TOTAL_MAX = '총액은 100조 원 이하로 입력해 주세요';
  var ERR_PEOPLE = '인원은 2~20명으로 입력해 주세요';

  // "100,000" 같은 입력을 정수로. 숫자가 아니면 NaN
  function parseAmount(text) {
    var s = String(text == null ? '' : text).replace(/[,\s]/g, '');
    return /^\d+$/.test(s) ? Number(s) : NaN;
  }

  // 인원: 숫자만 허용 ("1,2"처럼 쉼표가 섞이면 NaN). 앞뒤 공백만 무시
  function parseCount(text) {
    var s = String(text == null ? '' : text).trim();
    return /^\d+$/.test(s) ? Number(s) : NaN;
  }

  // input: { total, people, tipPercent, roundUnit } (숫자)
  // 결과: { ok: true, withTip, perPerson, leftover } 또는 { ok: false, error }
  function calculate(input) {
    var total = input.total;
    var people = input.people;
    var tip = input.tipPercent;
    var unit = input.roundUnit;

    if (typeof total !== 'number' || Number.isNaN(total) || total <= 0) return { ok: false, error: ERR_TOTAL };
    if (total > MAX_TOTAL) return { ok: false, error: ERR_TOTAL_MAX };   // 아주 긴 숫자(Infinity 포함)도 여기
    if (!Number.isInteger(total)) return { ok: false, error: ERR_TOTAL };
    if (!Number.isInteger(people) || people < MIN_PEOPLE || people > MAX_PEOPLE) {
      return { ok: false, error: ERR_PEOPLE };
    }
    if (TIP_OPTIONS.indexOf(tip) === -1) throw new Error('지원하지 않는 봉사료: ' + tip);
    if (ROUND_OPTIONS.indexOf(unit) === -1) throw new Error('지원하지 않는 올림 단위: ' + unit);

    var withTip = total + Math.round((total * tip) / 100);
    var perPerson = Math.ceil(withTip / (people * unit)) * unit;
    var leftover = perPerson * people - withTip;
    return { ok: true, withTip: withTip, perPerson: perPerson, leftover: leftover };
  }

  var api = {
    calculate: calculate,
    parseAmount: parseAmount,
    parseCount: parseCount,
    TIP_OPTIONS: TIP_OPTIONS,
    ROUND_OPTIONS: ROUND_OPTIONS,
    ERR_TOTAL: ERR_TOTAL,
    ERR_TOTAL_MAX: ERR_TOTAL_MAX,
    MAX_TOTAL: MAX_TOTAL,
    ERR_PEOPLE: ERR_PEOPLE,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DutchCalc = api;
})(this);
