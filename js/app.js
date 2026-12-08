// 화면 코드. 계산 로직은 js/calc.js (window.DutchCalc)
(function () {
  'use strict';

  var calc = window.DutchCalc;
  var form = document.getElementById('form');
  var totalInput = document.getElementById('total');
  var peopleInput = document.getElementById('people');
  var message = document.getElementById('message');
  var result = document.getElementById('result');
  var out = {
    perPerson: document.getElementById('perPerson'),
    withTip: document.getElementById('withTip'),
    leftover: document.getElementById('leftover'),
  };

  function won(n) {
    return n.toLocaleString('ko-KR') + '원';
  }

  function checkedValue(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return Number(el.value);
  }

  // 총액 칸: 올바른 숫자일 때만 세 자리마다 쉼표를 넣는다.
  // 잘못된 입력(-100, 1.5, 12a)은 고치지 않고 그대로 두어 오류 안내가 보이게 한다.
  function formatTotalInput() {
    var n = calc.parseAmount(totalInput.value);
    // 너무 큰 수는 쉼표를 넣으면 자릿수가 바뀌므로(정밀도 한계) 그대로 둔다 → 계산에서 총액 오류
    if (!Number.isSafeInteger(n)) return;
    var formatted = n.toLocaleString('ko-KR');
    if (formatted !== totalInput.value) totalInput.value = formatted;
  }

  function render() {
    var r = calc.calculate({
      total: calc.parseAmount(totalInput.value),
      people: calc.parseCount(peopleInput.value),
      tipPercent: checkedValue('tip'),
      roundUnit: checkedValue('round'),
    });

    if (!r.ok) {
      message.textContent = r.error;
      result.hidden = true;
      return;
    }
    message.textContent = '';
    out.perPerson.textContent = won(r.perPerson);
    out.withTip.textContent = won(r.withTip);
    out.leftover.textContent = won(r.leftover);
    result.hidden = false;
  }

  totalInput.addEventListener('input', function () { formatTotalInput(); render(); });
  form.addEventListener('input', render);
  form.addEventListener('change', render);
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  render();
})();
