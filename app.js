(function () {
  'use strict';
  var KEY = 'lawh.v1';
  var AR = function (n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); };
  function cardCount(n) {
    if (n === 0) return 'لا بطاقات';
    if (n === 1) return 'بطاقة واحدة';
    if (n === 2) return 'بطاقتان';
    if (n <= 10) return AR(n) + ' بطاقات';
    return AR(n) + ' بطاقة';
  }

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function seed() {
    return {
      cols: [
        { id: uid(), name: 'قائمة الانتظار', cards: [] },
        { id: uid(), name: 'قيد التنفيذ', cards: [] },
        { id: uid(), name: 'تم', cards: [] }
      ]
    };
  }

  var state = load();

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return seed();
      var d = JSON.parse(raw);
      if (!d || !Array.isArray(d.cols) || !d.cols.length) return seed();
      return d;
    } catch (e) { return seed(); }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  var board = document.getElementById('board');
  var colSwitch = document.getElementById('colSwitch');
  var activeCol = 0;
  var isMobile = function () { return window.matchMedia('(max-width: 780px)').matches; };
  var emptyMsg = document.getElementById('empty');
  var sheet = document.getElementById('sheet');
  var titleInput = document.getElementById('cardTitle');
  var noteInput = document.getElementById('cardNote');
  var editing = null;

  function render() {
    board.textContent = '';
    if (colSwitch) colSwitch.textContent = '';
    if (activeCol > state.cols.length - 1) activeCol = 0;
    state.cols.forEach(function (col, ci) {
      var wrap = document.createElement('section');
      wrap.className = 'l-col' + (ci === activeCol ? ' is-active' : '');

      var top = document.createElement('div');
      top.className = 'l-col-top';
      var name = document.createElement('h2');
      name.className = 'l-col-name';
      name.textContent = col.name;
      var count = document.createElement('span');
      count.className = 'l-count';
      count.textContent = cardCount(col.cards.length);
      top.appendChild(name);
      top.appendChild(count);

      var cards = document.createElement('div');
      cards.className = 'l-cards';

      col.cards.forEach(function (card, i) {
        var el = document.createElement('article');
        el.className = 'l-card';

        var h = document.createElement('h3');
        h.textContent = card.title;
        el.appendChild(h);
        if (card.note) {
          var p = document.createElement('p');
          p.textContent = card.note;
          el.appendChild(p);
        }

        var bar = document.createElement('div');
        bar.className = 'l-card-bar';

        var edit = mini('تعديل', function () { openSheet(ci, i); });
        var left = mini('→', function () { move(ci, i, ci - 1); });
        var right = mini('←', function () { move(ci, i, ci + 1); });
        left.setAttribute('aria-label', 'نقل إلى العمود السابق');
        right.setAttribute('aria-label', 'نقل إلى العمود التالي');
        if (ci === 0) left.disabled = true;
        if (ci === state.cols.length - 1) right.disabled = true;
        bar.appendChild(edit);
        bar.appendChild(left);
        bar.appendChild(right);
        el.appendChild(bar);

        var del = mini('حذف', function () {
          askConfirm('تحذف البطاقة «' + card.title + '»؟', function () {
            col.cards.splice(i, 1); save(); render();
          });
        });
        del.className = 'l-mini l-danger-mini';
        bar.appendChild(del);
        cards.appendChild(el);
      });

      var add = document.createElement('button');
      add.type = 'button';
      add.className = 'l-add';
      add.textContent = 'بطاقة جديدة';
      add.addEventListener('click', function () { openSheet(ci, -1); });

      wrap.appendChild(top);
      wrap.appendChild(cards);
      wrap.appendChild(add);
      board.appendChild(wrap);

      if (colSwitch) {
        var tab = document.createElement('button');
        tab.type = 'button';
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-selected', String(ci === activeCol));
        tab.textContent = col.name;
        tab.addEventListener('click', function () { activeCol = ci; render(); });
        colSwitch.appendChild(tab);
      }
    });

    var total = state.cols.reduce(function (a, c) { return a + c.cards.length; }, 0);
    emptyMsg.hidden = total > 0;
  }

  var confirmEl = document.getElementById('confirm');
  var confirmTextEl = document.getElementById('confirmText');
  var confirmYesBtn = confirmEl.querySelector('[data-confirm-yes]');
  var confirmNoBtn = confirmEl.querySelector('[data-confirm-no]');
  var confirmAction = null;

  function askConfirm(text, onYes, yesLabel, noLabel) {
    confirmTextEl.textContent = text;
    confirmAction = typeof onYes === 'function' ? onYes : null;
    confirmYesBtn.hidden = !confirmAction;
    confirmYesBtn.textContent = yesLabel || 'احذف';
    confirmNoBtn.textContent = noLabel || 'إلغاء';
    if (typeof confirmEl.showModal === 'function') confirmEl.showModal();
    else confirmEl.setAttribute('open', '');
  }

  function closeConfirm() {
    confirmAction = null;
    if (typeof confirmEl.close === 'function') confirmEl.close();
    else confirmEl.removeAttribute('open');
  }

  function showNotice(text) { askConfirm(text, null, '', 'حسناً'); }

  confirmEl.querySelector('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var action = confirmAction;
    closeConfirm();
    if (action) action();
  });
  confirmNoBtn.addEventListener('click', closeConfirm);

  function mini(label, fn) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'l-mini';
    b.textContent = label;
    b.addEventListener('click', fn);
    return b;
  }

  function openSheet(ci, i) {
    editing = { ci: ci, i: i };
    var card = i >= 0 ? state.cols[ci].cards[i] : null;
    titleInput.value = card ? card.title : '';
    noteInput.value = card ? card.note : '';
    document.querySelector('[data-delete]').hidden = !card;
    if (typeof sheet.showModal === 'function') sheet.showModal();
    else sheet.setAttribute('open', '');
    titleInput.focus();
  }

  function closeSheet() {
    editing = null;
    if (typeof sheet.close === 'function') sheet.close();
    else sheet.removeAttribute('open');
  }

  function move(ci, i, to) {
    if (to < 0 || to >= state.cols.length) return;
    var card = state.cols[ci].cards.splice(i, 1)[0];
    state.cols[to].cards.push(card);
    if (isMobile()) activeCol = to;
    save(); render();
  }

  sheet.querySelector('form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!editing) return;
    var title = titleInput.value.trim();
    if (!title) return;
    var note = noteInput.value.trim();
    var col = state.cols[editing.ci];
    if (editing.i >= 0) { col.cards[editing.i].title = title; col.cards[editing.i].note = note; }
    else { col.cards.push({ id: uid(), title: title, note: note }); }
    save(); closeSheet(); render();
  });
  sheet.querySelector('[data-cancel]').addEventListener('click', closeSheet);
  sheet.querySelector('[data-delete]').addEventListener('click', function () {
    if (!editing || editing.i < 0) return;
    state.cols[editing.ci].cards.splice(editing.i, 1);
    save(); closeSheet(); render();
  });

  document.querySelector('[data-export]').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'lawh-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  });
  var file = document.getElementById('importFile');
  document.querySelector('[data-import]').addEventListener('click', function () { file.click(); });
  file.addEventListener('change', function () {
    var f = file.files && file.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var d = JSON.parse(String(reader.result));
        if (!d || !Array.isArray(d.cols)) throw new Error('bad');
        state = d; save(); render();
      } catch (e) { showNotice('الملف مش صالح. جرّب ملف JSON اتصدّر من لَوح.'); }
      file.value = '';
    };
    reader.readAsText(f);
  });

  render();
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
