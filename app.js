/* كاتِب — تعلّم الطباعة بالعربية. كل شيء على الجهاز، بلا شبكة وبلا حساب. */
(function () {
  'use strict';

  /* ---------- لوحة المفاتيح العربية (موضع الحرف على الكيبورد الفيزيائي) ---------- */
  var ROWS = [
    [['ض','KeyQ','l1'],['ص','KeyW','l2'],['ث','KeyE','l3'],['ق','KeyR','l4'],['ف','KeyT','l4'],
     ['غ','KeyY','r4'],['ع','KeyU','r4'],['ه','KeyI','r3'],['خ','KeyO','r2'],['ح','KeyP','r1'],
     ['ج','BracketLeft','r1'],['د','BracketRight','r1']],
    [['ش','KeyA','l1'],['س','KeyS','l2'],['ي','KeyD','l3'],['ب','KeyF','l4'],['ل','KeyG','l4'],
     ['ا','KeyH','r4'],['ت','KeyJ','r4'],['ن','KeyK','r3'],['م','KeyL','r2'],['ك','Semicolon','r1'],['ط','Quote','r1']],
    [['ئ','KeyZ','l1'],['ء','KeyX','l2'],['ؤ','KeyC','l3'],['ر','KeyV','l4'],['ى','KeyN','r4'],
     ['ة','KeyM','r3'],['و','Comma','r2'],['ز','Period','r1'],['ظ','Slash','r1']]
  ];
  var FINGER = { l1:'الخنصر الأيسر', l2:'البنصر الأيسر', l3:'الوسطى اليسرى', l4:'السبابة اليسرى',
                 r4:'السبابة اليمنى', r3:'الوسطى اليمنى', r2:'البنصر الأيمن', r1:'الخنصر الأيمن' };
  var CODE2CHAR = {}, CHAR2KEY = {};
  ROWS.forEach(function (row) {
    row.forEach(function (k) { CODE2CHAR[k[1]] = k[0]; CHAR2KEY[k[0]] = { code: k[1], finger: k[2] }; });
  });
  CODE2CHAR.Space = ' ';

  /* ---------- مولّد شبه عشوائي ثابت حتى يكون نص الدرس واحدًا كل مرة ---------- */
  function rng(seed) {
    var s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }
  function pick(arr, r) { return arr[Math.floor(r() * arr.length)]; }

  var SETS = {
    home:   ['ش','س','ي','ب','ل','ا','ت','ن','م','ك'],
    top:    ['ض','ص','ث','ق','ف','غ','ع','ه','خ','ح','ج','د'],
    bottom: ['ئ','ء','ؤ','ر','ى','ة','و','ز','ظ']
  };
  var VOWELS = ['ا','ي','و'];
  var WORDS = ['كتاب','قلم','بيت','ماء','شمس','قمر','نور','علم','عمل','صبر','شكر','طريق','سلام','كلام',
    'حروف','لوحة','مفاتيح','تدريب','سرعة','دقة','درس','سطر','نص','يد','عين','قلب','سلام','نجاح','وقت','عقل',
    'مكتبة','سبورة','ورقة','حبر','صوت','باب','سماء','نجم','بحر','نهر','سوق','طريق','جسر','حقل','زرع'];
  var SENTENCES = ['العلم نور', 'الصبر مفتاح الفرج', 'خير الكلام ما قل ودل', 'من جد وجد',
    'الوقت كالسيف', 'قل الحق ولو على نفسك', 'العمل سر النجاح', 'اطلب العلم من المهد',
    'سلام على من اتبع الهدى', 'خذ الكتاب بقوة'];

  function seq(letters, seed, groups) {
    var r = rng(seed), out = [];
    for (var i = 0; i < (groups || 12); i++) {
      var g = '';
      for (var j = 0; j < 3; j++) g += pick(letters, r);
      out.push(g);
    }
    return out.join(' ');
  }
  function syllables(cons, seed) {
    var r = rng(seed), out = [];
    for (var i = 0; i < 14; i++) out.push(pick(cons, r) + pick(VOWELS, r));
    return out.join(' ');
  }
  function wordRun(seed, n) {
    var r = rng(seed), out = [], seen = {};
    while (out.length < (n || 14)) {
      var w = pick(WORDS, r);
      if (seen[w]) continue;
      seen[w] = 1; out.push(w);
    }
    return out.join(' ');
  }

  var STAGES = [
    { id: 'letters', name: 'حروف' },
    { id: 'syllables', name: 'مقاطع' },
    { id: 'words', name: 'كلمات' },
    { id: 'sentences', name: 'جُمل' }
  ];

  var LESSONS = [
    { id: 'l-home', stage: 'letters', title: 'الصف الأوسط', text: seq(SETS.home, 11), keys: 'ش س ي ب ل ا ت ن م ك' },
    { id: 'l-top', stage: 'letters', title: 'الصف الأعلى', text: seq(SETS.top, 12), keys: 'ض ص ث ق ف غ ع ه خ ح ج د' },
    { id: 'l-bottom', stage: 'letters', title: 'الصف الأسفل', text: seq(SETS.bottom, 13), keys: 'ئ ء ؤ ر ى ة و ز ظ' },
    { id: 'l-all', stage: 'letters', title: 'كل الحروف', text: seq(SETS.home.concat(SETS.top, SETS.bottom), 14), keys: 'كل الحروف' },
    { id: 's-home', stage: 'syllables', title: 'مقاطع الصف الأوسط', text: syllables(['ب','ت','ن','م','ك','ل','س','ش'], 21), keys: 'با بي بو…' },
    { id: 's-mix', stage: 'syllables', title: 'مقاطع مختلطة', text: syllables(['ر','ق','ف','ع','د','ج','ح','ط'], 22), keys: 'را ري رو…' },
    { id: 'w-1', stage: 'words', title: 'كلمات قصيرة', text: wordRun(31, 12), keys: 'كلمات من ٢ إلى ٤ حروف' },
    { id: 'w-2', stage: 'words', title: 'كلمات متوسطة', text: wordRun(32, 14), keys: 'كلمات أطول' },
    { id: 'j-1', stage: 'sentences', title: 'جُمل قصيرة', text: SENTENCES.slice(0, 4).join(' — '), keys: 'جُمل مفيدة' },
    { id: 'j-2', stage: 'sentences', title: 'جُمل أطول', text: SENTENCES.slice(4).join(' — '), keys: 'جُمل أطول' }
  ];

  /* ---------- التخزين المحلي ---------- */
  var LSKEY = 'katib.progress.v1';
  function load() {
    try {
      var raw = localStorage.getItem(LSKEY);
      if (!raw) return { lessons: {}, days: [] };
      var d = JSON.parse(raw);
      d.lessons = d.lessons || {}; d.days = d.days || [];
      return d;
    } catch (e) { return { lessons: {}, days: [] }; }
  }
  function save(d) { try { localStorage.setItem(LSKEY, JSON.stringify(d)); } catch (e) {} }
  var progress = load();

  /* ---------- أدوات ---------- */
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }
  function mmss(ms) {
    var s = Math.max(0, Math.round(ms / 1000));
    var m = Math.floor(s / 60); s = s % 60;
    return (m < 10 ? '٠' : '') + ar(m) + ':' + (s < 10 ? '٠' : '') + ar(s);
  }
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function $(id) { return document.getElementById(id); }

  /* ---------- الواجهة: الرئيسية ---------- */
  var state = { stage: 'letters' };

  function renderTabs() {
    var nav = $('k-tabs'); nav.innerHTML = '';
    STAGES.forEach(function (st) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'k-tab'; b.textContent = st.name;
      b.setAttribute('aria-selected', st.id === state.stage ? 'true' : 'false');
      b.addEventListener('click', function () { state.stage = st.id; renderTabs(); renderLessons(); });
      nav.appendChild(b);
    });
  }

  function renderLessons() {
    var box = $('k-lessons'); box.innerHTML = '';
    LESSONS.filter(function (l) { return l.stage === state.stage; }).forEach(function (l) {
      var rec = progress.lessons[l.id] || {};
      var card = document.createElement('button');
      card.type = 'button'; card.className = 'k-lesson';
      card.innerHTML =
        '<span class="k-lesson-top"><span class="k-lesson-title"></span>' +
        (rec.best ? '<span class="k-badge"></span>' : '') + '</span>' +
        '<span class="k-lesson-keys"></span>' +
        '<span class="k-lesson-sub"></span>';
      card.querySelector('.k-lesson-title').textContent = l.title;
      card.querySelector('.k-lesson-keys').textContent = l.keys;
      card.querySelector('.k-lesson-sub').textContent = rec.best
        ? 'أفضل نتيجة: ' + ar(rec.best) + ' كلمة/دقيقة بدقة ' + ar(Math.round(rec.acc || 0)) + '٪'
        : 'لم تجرّبه بعد';
      if (rec.best) card.querySelector('.k-badge').textContent = ar(rec.best) + ' ك/د';
      card.addEventListener('click', function () { start(l); });
      box.appendChild(card);
    });
  }

  function renderHomeStats() {
    var best = 0, accSum = 0, accN = 0, done = 0;
    Object.keys(progress.lessons).forEach(function (id) {
      var r = progress.lessons[id];
      if (!r) return;
      if (r.best > best) best = r.best;
      if (r.acc) { accSum += r.acc; accN++; }
      if (r.done) done++;
    });
    $('k-best-speed').textContent = ar(best);
    $('k-avg-acc').textContent = ar(accN ? Math.round(accSum / accN) : 0) + '٪';
    $('k-done-count').textContent = ar(done);
    $('k-streak').textContent = ar(streak());
  }

  function streak() {
    var days = (progress.days || []).slice().sort();
    if (!days.length) return 0;
    var set = {}; days.forEach(function (d) { set[d] = 1; });
    var n = 0, cur = new Date();
    for (;;) {
      var k = cur.getFullYear() + '-' + String(cur.getMonth() + 1).padStart(2, '0') + '-' + String(cur.getDate()).padStart(2, '0');
      if (set[k]) { n++; cur.setDate(cur.getDate() - 1); }
      else if (n === 0 && k === todayKey()) { cur.setDate(cur.getDate() - 1); }
      else break;
    }
    return n;
  }

  /* ---------- لوحة المفاتيح ---------- */
  function renderBoard() {
    var board = $('k-board'); board.innerHTML = '';
    ROWS.forEach(function (row) {
      var div = document.createElement('div'); div.className = 'k-row';
      row.forEach(function (k) {
        var key = document.createElement('div');
        key.className = 'k-key'; key.dataset.code = k[1]; key.dataset.f = k[2];
        key.textContent = k[0];
        div.appendChild(key);
      });
      board.appendChild(div);
    });
    var sp = document.createElement('div'); sp.className = 'k-row';
    var spk = document.createElement('div'); spk.className = 'k-key space'; spk.dataset.code = 'Space';
    spk.textContent = 'مسافة';
    sp.appendChild(spk); board.appendChild(sp);
  }

  function hintKey(ch) {
    var keys = document.querySelectorAll('.k-key');
    for (var i = 0; i < keys.length; i++) keys[i].classList.remove('hint');
    var info = CHAR2KEY[ch];
    var code = info ? info.code : (ch === ' ' ? 'Space' : null);
    if (!code) { $('k-fingers').textContent = ''; return; }
    var el = document.querySelector('.k-key[data-code="' + code + '"]');
    if (el) el.classList.add('hint');
    $('k-fingers').textContent = ch === ' ' ? 'الإصبع: الإبهام (مسافة)' : ('الإصبع: ' + FINGER[info.finger]);
  }

  /* ---------- التمرين ---------- */
  var run = null, tick = null;

  function show(view) {
    ['k-home', 'k-practice', 'k-result'].forEach(function (id) { $(id).hidden = id !== view; });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function start(lesson) {
    run = { lesson: lesson, text: lesson.text, idx: 0, errors: 0, typed: 0, correct: 0, t0: Date.now(), tEnd: 0, done: false };
    $('k-lesson-name').textContent = lesson.title;
    $('k-progress-fill').style.width = '0%';
    $('k-speed').textContent = '٠'; $('k-acc').textContent = '١٠٠٪';
    $('k-time').textContent = '٠٠:٠٠'; $('k-errors').textContent = '٠';
    renderTarget();
    show('k-practice');
    hintKey(lesson.text.charAt(0));
    if (tick) clearInterval(tick);
    tick = setInterval(updateLive, 200);
  }

  function renderTarget() {
    var box = $('k-target'); box.innerHTML = '';
    var frag = document.createDocumentFragment();
    for (var i = 0; i < run.text.length; i++) {
      var sp = document.createElement('span');
      sp.className = 'ch' + (run.text[i] === ' ' ? ' space' : '') + (i === run.idx ? ' now' : '');
      sp.textContent = run.text[i] === ' ' ? '\u00A0' : run.text[i];
      frag.appendChild(sp);
    }
    box.appendChild(frag);
  }

  function paint(i, cls) {
    var spans = $('k-target').children;
    if (!spans[i]) return;
    spans[i].classList.remove('now');
    if (cls) spans[i].classList.add(cls);
    if (spans[i + 1]) spans[i + 1].classList.add('now');
  }

  function updateLive() {
    if (!run) return;
    var elapsed = run.t0 ? (Date.now() - run.t0) : 0;
    var mins = elapsed / 60000;
    var wpm = mins > 0.02 ? Math.round((run.correct / 5) / mins) : 0;
    var acc = run.typed ? Math.round((run.correct / run.typed) * 100) : 100;
    $('k-speed').textContent = ar(wpm);
    $('k-acc').textContent = ar(acc) + '٪';
    $('k-time').textContent = mmss(elapsed);
    $('k-errors').textContent = ar(run.errors);
  }

  function onKey(e) {
    if (!run || run.done) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Backspace') {
      e.preventDefault();
      if (run.idx > 0) {
        run.idx--;
        var spans = $('k-target').children;
        if (spans[run.idx]) { spans[run.idx].classList.remove('done', 'bad', 'now'); spans[run.idx].classList.add('now'); }
        if (spans[run.idx + 1]) spans[run.idx + 1].classList.remove('now');
        hintKey(run.text.charAt(run.idx));
      }
      return;
    }
    var ch = CODE2CHAR[e.code];
    if (ch === undefined && e.key && e.key.length === 1) ch = e.key;
    if (ch === undefined) return;
    e.preventDefault();
    if (!run.t0) run.t0 = Date.now();

    var expected = run.text.charAt(run.idx);
    run.typed++;
    var ok = ch === expected;
    if (ok) run.correct++; else run.errors++;
    var keyEl = document.querySelector('.k-key[data-code="' + e.code + '"]');
    if (keyEl) { keyEl.classList.add('press'); setTimeout(function () { keyEl.classList.remove('press'); }, 90); }
    paint(run.idx, ok ? 'done' : 'bad');
    run.idx++;
    $('k-progress-fill').style.width = Math.round((run.idx / run.text.length) * 100) + '%';
    if (run.idx >= run.text.length) { finish(); return; }
    hintKey(run.text.charAt(run.idx));
    updateLive();
  }

  function finish() {
    run.done = true;
    run.tEnd = Date.now();
    if (tick) { clearInterval(tick); tick = null; }
    var elapsed = run.tEnd - (run.t0 || run.tEnd);
    var mins = elapsed / 60000;
    var wpm = mins > 0.02 ? Math.round((run.correct / 5) / mins) : 0;
    var acc = run.typed ? Math.round((run.correct / run.typed) * 100) : 100;

    $('k-r-speed').textContent = ar(wpm);
    $('k-r-acc').textContent = ar(acc) + '٪';
    $('k-r-time').textContent = mmss(elapsed);
    $('k-r-errors').textContent = ar(run.errors);

    var rec = progress.lessons[run.lesson.id] || { best: 0, acc: 0, done: false };
    var improved = wpm > (rec.best || 0);
    rec.best = Math.max(rec.best || 0, wpm);
    rec.acc = acc;
    rec.done = true;
    progress.lessons[run.lesson.id] = rec;
    var t = todayKey();
    if (progress.days.indexOf(t) < 0) progress.days.push(t);
    save(progress);

    $('k-result-title').textContent = improved && wpm > 0 ? 'رقم قياسي جديد' : 'انتهى التمرين';
    $('k-r-note').textContent = acc >= 97
      ? 'دقة عالية. جرّب الدرس التالي أو زوّد سرعتك شويّة.'
      : (acc >= 90 ? 'دقة كويسة. خفّف السرعة شويّة لحد ما الأخطاء تقل.' : 'الأخطاء كتير. أعد التمرين ببطء وركّز على الإصبع الصح.');
    show('k-result');
    renderLessons();
    renderHomeStats();
  }

  function nextLesson() {
    var i = LESSONS.indexOf(run.lesson);
    var n = LESSONS[(i + 1) % LESSONS.length];
    state.stage = n.stage; renderTabs(); renderLessons();
    start(n);
  }

  /* ---------- ربط الأحداث ---------- */
  function bind() {
    $('k-start').addEventListener('click', function () {
      var first = LESSONS.filter(function (l) { return l.stage === state.stage; })[0];
      start(first);
    });
    $('k-free').addEventListener('click', function () {
      start({ id: 'free', stage: 'free', title: 'تمرين حر', text: wordRun(Date.now() % 9973, 16), keys: 'كلمات عشوائية' });
    });
    $('k-back').addEventListener('click', function () { if (tick) { clearInterval(tick); tick = null; } show('k-home'); });
    $('k-again').addEventListener('click', function () { start(run.lesson); });
    $('k-next').addEventListener('click', nextLesson);
    $('k-home-link').addEventListener('click', function (e) { e.preventDefault(); show('k-home'); });
    document.addEventListener('keydown', onKey);
  }

  function init() {
    renderTabs(); renderLessons(); renderHomeStats(); renderBoard(); bind();
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () {});
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
