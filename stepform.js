// One-question-at-a-time request form. Enhances every form.sf; without JS the form shows all questions.
(function () {
  document.querySelectorAll('form.sf').forEach(function (form) {
    var steps = [].slice.call(form.querySelectorAll('.sf-step'));
    var review = form.querySelector('.sf-review');
    var progress = form.querySelector('.sf-progress');
    var count = form.querySelector('.sf-count');
    var bar = form.querySelector('.sf-bar i');
    var back = form.querySelector('.sf-back');
    var go = form.querySelector('.sf-nav .btn');
    var sum = form.querySelector('.sf-sum');
    var all = steps.concat([review]);
    var i = 0;

    form.classList.add('sf-on');
    form.noValidate = true; // each step is checked on its own below
    progress.hidden = false;
    review.hidden = false;

    function val(name) {
      var el = form.querySelector('[name="' + name + '"]:checked') || form.querySelector('[name="' + name + '"]:not([type=radio])');
      return el ? el.value.trim() : '';
    }
    function buildSummary() {
      var rows = [['Business', val('business')], ['Town', val('town')], ['Kind', val('type')],
                  ['Main goal', val('goal')], ['Your name', val('name')], ['Reach you at', val('contact')], ['Note', val('message')]];
      sum.innerHTML = '';
      rows.forEach(function (r) {
        if (!r[1]) return;
        var dt = document.createElement('dt'); dt.textContent = r[0];
        var dd = document.createElement('dd'); dd.textContent = r[1];
        sum.appendChild(dt); sum.appendChild(dd);
      });
    }
    function show(n, focus) {
      i = n;
      all.forEach(function (s, k) { s.classList.toggle('cur', k === n); });
      var onReview = n === steps.length;
      count.textContent = onReview ? 'Ready to send' : 'Question ' + (n + 1) + ' of ' + steps.length;
      bar.style.width = (onReview ? 100 : (n / steps.length) * 100) + '%';
      back.hidden = n === 0;
      go.textContent = onReview ? 'Send my request' : 'Next';
      if (onReview) buildSummary();
      if (!focus) return;
      if (onReview) { review.querySelector('h3').focus(); return; }
      var s = steps[n];
      var f = s.querySelector('input:checked') || s.querySelector('input:not([type=hidden]),textarea');
      if (f) f.focus();
    }
    function stepValid() {
      var fields = steps[i].querySelectorAll('input,textarea');
      for (var k = 0; k < fields.length; k++) if (!fields[k].checkValidity()) { fields[k].reportValidity(); return false; }
      return true;
    }

    form.addEventListener('submit', function (e) {
      if (i < steps.length) { e.preventDefault(); if (stepValid()) show(i + 1, true); return; }
      // on the review screen: make sure nothing required was skipped
      for (var k = 0; k < steps.length; k++) {
        var bad = steps[k].querySelector('input:invalid,textarea:invalid');
        if (bad) { e.preventDefault(); show(k, false); bad.reportValidity(); bad.focus(); return; }
      }
    });
    back.addEventListener('click', function () { show(Math.max(0, i - 1), true); });
    // a tap on an answer moves straight to the next question
    steps.forEach(function (s, k) {
      s.querySelectorAll('input[type=radio]').forEach(function (r) {
        r.addEventListener('click', function (e) {
          if (e.detail === 0) return; // keyboard arrow selection: stay put, Enter/Next moves on
          setTimeout(function () { if (i === k) show(k + 1, true); }, 220);
        });
      });
    });
    show(0, false);
  });
})();
