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

  // 총액 칸: 입력하는 동안 숫자만 남기고 세 자리마다 쉼표
  function formatTotalInput() {
    var digits = totalInput.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
    var formatted = digits ? Number(digits).toLocaleString('ko-KR') : '';
    if (formatted !== totalInput.value) totalInput.value = formatted;
  }

  function render() {
    var r = calc.calculate({
      total: calc.parseAmount(totalInput.value),
      people: calc.parseAmount(peopleInput.value),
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
