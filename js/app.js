/* ==========================================================
   app.js - screens, activities, feedback, rewards, report.
   ========================================================== */
(function () {
  'use strict';
  var App = window.App, A = App.art, $ = App.$, $$ = App.$$;
  var host, coachEl, coachBox, btnBack, btnNext, btnCheck, btnHint, btnSay, taskText, stagesEl, nextLabel, ws;
  var cur = null; /* the screen now showing: {sc, st, T, ui} */

  function station(id) { return App.STATIONS.filter(function (s) { return s.id === id; })[0]; }
  function stationIndex(id) { return App.STATIONS.indexOf(station(id)); }
  var C = App.Course;
  function unlocked(k) { return C.stationOpen(k); }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function sortedSame(a, b) { return same(a.slice().sort(), b.slice().sort()); }

  function coach(text, tone) {
    coachEl.textContent = text || '';
    coachBox.className = 'coach' + (tone ? ' coach--' + tone : '');
    void coachBox.offsetWidth; coachBox.classList.add('pop');
  }
  function show(btn, on) { btn.hidden = !on; }

  /* ---------- option pictures ---------- */
  function optHTML(o) {
    if (o.indexOf('icon:') === 0) return A.vehicle(o.slice(5));
    if (o.indexOf('shape:') === 0) return A.piece(o.slice(6));
    if (o.indexOf('block:') === 0) return A.block(o.slice(6));
    return '<span class="opt__text">' + o + '</span>';
  }
  function optName(sc, i) { return (sc.labels && sc.labels[i]) || sc.opts[i]; }

  /* ---------- scored practice ---------- */
  function item(sc) {
    var it = App.S.items[sc.qid];
    if (!it) it = App.S.items[sc.qid] = { tries: 0, done: false, correct: false, pts: 0, wrong: [], hint: false };
    return it;
  }
  function maxTries(sc) { return sc.opts ? Math.min(MAX_WRONG, sc.opts.length - 1) : MAX_WRONG; }
  function tryBar(sc) {
    var it = item(sc), left = maxTries(sc) - it.tries, stars = '', i;
    var n = it.done ? (it.correct ? 3 - it.tries : 0) : 2 - it.tries;
    for (i = 0; i < 2; i++) stars += '<i class="' + (i < n ? 'on' : '') + '">&#9733;</i>';
    var msg = it.done ? (it.correct ? 'Solved!' : 'Answer shown.') : left + (left === 1 ? ' try left.' : ' tries left.') + ' A wrong answer costs a star.';
    return '<div class="trybar"><span class="trybar__stars" aria-hidden="true">' + stars + '</span><span>' + msg + '</span>' +
      (it.done ? '<button type="button" class="btn btn--sm" data-path>Show the path</button>' : '') + '</div>';
  }
  /* returns 'right', 'wrong', 'reveal' or 'repeat' */
  function judge(sc, response, ok) {
    var it = item(sc), key = JSON.stringify(response);
    if (!ok && it.wrong.indexOf(key) >= 0) return 'repeat';
    it.tries++; it.response = response;
    if (ok) {
      it.done = it.correct = true; it.pts = [1, 0.7, 0.1][it.tries - 1];
      return 'right';
    }
    it.wrong.push(key);
    if (it.tries >= maxTries(sc)) { it.done = true; it.pts = 0.1; return 'reveal'; }
    return 'wrong';
  }
  function feedback(sc, verdict, mistake, node) {
    var it = item(sc), left = maxTries(sc) - it.tries;
    if (verdict === 'right') { App.sfx('ok'); App.burst(node, 14); coach('Yes! ' + sc.work[sc.work.length - 1], 'ok'); }
    else if (verdict === 'repeat') { coach('You tried that one. Pick another.', 'no'); }
    else if (verdict === 'reveal') { App.sfx('no'); coach('Here is the answer. Tap Show the path.', 'no'); }
    else { App.sfx('no'); coach('One star lost, ' + left + ' left to try. ' + (it.tries === 1 ? mistake : sc.step), 'no'); }
  }
  function award(id) {
    if (App.S.badges[id]) return;
    App.S.badges[id] = true;
    var t = App.el('div', 'toast', '<span class="medal">&#9733;</span><span>New badge: <b>' + App.BADGES[id].name + '</b></span>');
    $('#app').appendChild(t);
    setTimeout(function () { App.sfx('win'); App.confetti(40); }, 250);
    setTimeout(t.remove.bind(t), 3200);
  }

  /* walk through the working, forwards and back */
  function showPath(title, steps) {
    var k = 0, m = App.el('div', 'modal path', '');
    function draw() {
      m.innerHTML = '<div class="modal__card path__card" role="dialog" aria-modal="true" aria-label="' + title + '"><div class="modal__head"><h2>' + title + '</h2><button type="button" class="btn btn--sm" data-x>Close</button></div>' +
        '<ol class="path__list">' + steps.map(function (s, i) { return '<li class="' + (i < k ? 'was' : i === k ? 'now' : 'later') + '">' + (i <= k ? s : '&hellip;') + '</li>'; }).join('') + '</ol>' +
        '<div class="path__nav"><button type="button" class="btn btn--sm" data-p ' + (k ? '' : 'disabled') + '>Step back</button><button type="button" class="btn btn--sm" data-n ' + (k < steps.length - 1 ? '' : 'disabled') + '>Next step</button></div></div>';
      $('[data-x]', m).onclick = function () { m.remove(); };
      $('[data-p]', m).onclick = function () { k--; draw(); };
      $('[data-n]', m).onclick = function () { k++; App.sfx('pop'); draw(); };
    }
    draw(); $('#app').appendChild(m);
    var b = $('[data-n]', m); if (b && !b.disabled) b.focus();
  }

  function assessing() { return cur.st.assess; }
  function iaResp(sc) { return App.S.ia.resp[sc.qid]; }
  function setResp(sc, v) { if (v == null || (v.length === 0)) delete App.S.ia.resp[sc.qid]; else App.S.ia.resp[sc.qid] = v; App.save(); }
  function missionHead(sc) { return sc.mission ? '<p class="mission">' + sc.mission + '</p>' : ''; }
  function noteBox(sc) { return sc.note ? '<p class="note">' + sc.note + '</p>' : ''; }

  /* =========================================================
     screen types. Each has draw(), and may have check(),
     ready() (may Next be pressed), back()/next() (inner steps).
     ========================================================= */
  var TYPES = {};
  var MAX_WRONG = 2;
  /* guided activities: count a wrong check; on the last one, fill in the answer */
  function missed(fill, text) {
    cur.ui.fails = (cur.ui.fails || 0) + 1;
    if (cur.ui.fails < MAX_WRONG) return false;
    fill(); cur.ui.done = cur.ui.shown = true; redraw();
    coach('Here is the right answer. ' + text + ' Press Next.', 'no');
    return true;
  }
  var SHOWN = 'This is the right answer. Press Next.';

  TYPES.story = {
    coach: function () { return 'Hoot! Press Next.'; },
    draw: function () {
      var sc = cur.sc;
      host.innerHTML = A.scene(sc.scene) + '<div class="story"><div class="story__owl">' + A.owl() + '</div><div class="story__card"><h2>' + sc.title + '</h2><p>' + sc.text + '</p></div></div>';
    }
  };

  TYPES.tour = {
    coach: function () { return cur.sc.steps[cur.ui.k || 0].text; },
    draw: function () {
      var k = cur.ui.k || 0, s = cur.sc.steps[k];
      host.innerHTML = A.scene('dock') + '<div class="tourcard"><h2>Your tools</h2><p>' + s.text + '</p><p class="tourcard__n">' + (k + 1) + ' of ' + cur.sc.steps.length + '</p><span class="tourcard__arrow">&#8595;</span></div>';
      $$('.spot').forEach(function (e) { e.classList.remove('spot'); });
      show(btnCheck, true); show(btnHint, true); show(btnSay, true);
      btnCheck.disabled = true;
      var t = $(s.sel); if (t) t.classList.add('spot');
      coach(s.text);
    },
    next: function () { if ((cur.ui.k || 0) < cur.sc.steps.length - 1) { cur.ui.k = (cur.ui.k || 0) + 1; return true; } return false; },
    back: function () { if (cur.ui.k > 0) { cur.ui.k--; return true; } return false; }
  };

  TYPES.teach = {
    coach: function () { return cur.ui.done ? 'Good. Press Next.' : 'Look, then answer the little question.'; },
    draw: function () {
      var sc = cur.sc, ui = cur.ui, c = sc.check;
      host.innerHTML = '<div class="split"><div class="split__main">' + A.visual(sc.visual) + '<p class="note">' + sc.note + '</p>' +
        (sc.words ? '<div class="words">' + sc.words.map(function (w) { return '<span><b>' + w[0] + '</b>' + w[1] + '</span>'; }).join('') + '</div>' : '') +
        '</div><div class="check"><p class="check__q">' + c.q + '</p>' + c.opts.map(function (o, i) {
          var cls = ui.done && i === c.a ? ' is-ok' : (ui.wrong || []).indexOf(i) >= 0 ? ' is-no' : '';
          return '<button type="button" class="card check__opt' + cls + '" data-i="' + i + '"' + (ui.done ? ' disabled' : '') + '>' + o + '</button>';
        }).join('') + '</div></div>';
      $$('[data-i]', host).forEach(function (b) {
        b.onclick = function () {
          var i = +b.dataset.i;
          ui.wrong = ui.wrong || [];
          if (i === c.a) { ui.done = true; App.sfx('ok'); redraw(); coach(c.why[i], 'ok'); App.burst($('.check__opt.is-ok', host)); }
          else {
            if (ui.wrong.indexOf(i) < 0) ui.wrong.push(i);
            App.sfx('no');
            if (ui.wrong.length >= 2 || ui.wrong.length >= c.opts.length - 1) { ui.done = true; redraw(); coach('The answer is ' + c.opts[c.a] + '. ' + c.why[i], 'no'); }
            else { redraw(); coach(c.why[i], 'no'); }
          }
        };
      });
    },
    ready: function () { return !!cur.ui.done; }
  };

  TYPES.wheel = {
    coach: function () { return 'Press plus or minus to turn the key.'; },
    draw: function () {
      var sc = cur.sc, ui = cur.ui;
      if (ui.k == null) { ui.k = 0; ui.mode = 'enc'; ui.tried = []; }
      var coded = App.shiftWord(sc.word, ui.k), enc = ui.mode === 'enc';
      host.innerHTML = '<div class="wheelwrap">' + A.wheel(ui.k) + '<div class="wheelside">' +
        '<div class="seg"><button type="button" class="card' + (enc ? ' is-sel' : '') + '" data-mode="enc">Encode (hide)</button><button type="button" class="card' + (enc ? '' : ' is-sel') + '" data-mode="dec">Decode (show)</button></div>' +
        '<div class="pair"><div class="pair__row">' + A.tiles(enc ? sc.word : coded, enc ? 'tile--plain' : 'tile--code') + '</div><div class="pair__key">' + (enc ? 'forward ' : 'back ') + ui.k + ' &#8595;</div><div class="pair__row">' + A.tiles(enc ? coded : sc.word, enc ? 'tile--code' : 'tile--plain') + '</div></div>' +
        '<div class="keys"><button type="button" class="card card--round" data-d="-1" aria-label="Key down">&minus;</button>' +
        [1, 2, 20].map(function (k) { return '<button type="button" class="card' + (ui.k === k ? ' is-sel' : '') + '" data-k="' + k + '">Key ' + k + '</button>'; }).join('') +
        '<button type="button" class="card card--round" data-d="1" aria-label="Key up">+</button></div>' +
        '<p class="count">Keys tried: ' + Math.min(ui.tried.length, 3) + ' of 3</p></div></div>';
      function set(k) {
        var prev = ui.k;
        ui.k = (k + 26) % 26;
        if (ui.k && ui.tried.indexOf(ui.k) < 0) ui.tried.push(ui.k);
        App.sfx('pop');
        var from = -prev * 360 / 26, to = -ui.k * 360 / 26;
        redraw();
        var g = $('.wheel__in', host);
        g.style.transform = 'rotate(' + from + 'deg)'; void g.getBoundingClientRect(); g.style.transform = 'rotate(' + to + 'deg)';
        if (ui.tried.length >= 3) coach('Great! Same key, going back, shows the word.', 'ok');
      }
      $$('[data-d]', host).forEach(function (b) { b.onclick = function () { set(ui.k + +b.dataset.d); }; });
      $$('[data-k]', host).forEach(function (b) { b.onclick = function () { set(+b.dataset.k); }; });
      $$('[data-mode]', host).forEach(function (b) { b.onclick = function () { ui.mode = b.dataset.mode; redraw(); coach(ui.mode === 'dec' ? 'Decode goes back the same number of steps.' : 'Encode goes forward.'); }; });
    },
    ready: function () { return (cur.ui.tried || []).length >= 3; }
  };

  TYPES.ido = {
    coach: function () { return cur.sc.steps[cur.ui.k || 0].say; },
    draw: function () {
      var k = cur.ui.k || 0, s = cur.sc.steps[k];
      cur.ui.max = Math.max(cur.ui.max || 0, k);
      host.innerHTML = '<div class="ido"><p class="ido__tag">Watch Ollie</p><div class="ido__stage">' + A.visual(s.visual) + '</div>' +
        '<div class="feet" aria-label="Steps">' + cur.sc.steps.map(function (x, i) {
          return '<button type="button" class="foot' + (i === k ? ' is-now' : i <= cur.ui.max ? ' is-was' : '') + '" data-s="' + i + '"' + (i > cur.ui.max ? ' disabled' : '') + ' aria-label="Step ' + (i + 1) + '">' + (i + 1) + '</button>';
        }).join('') + '</div></div>';
      $$('[data-s]', host).forEach(function (b) { b.onclick = function () { cur.ui.k = +b.dataset.s; redraw(); coach(cur.sc.steps[cur.ui.k].say); }; });
    },
    next: function () { var k = cur.ui.k || 0; if (k < cur.sc.steps.length - 1) { cur.ui.k = k + 1; App.sfx('pop'); return true; } return false; },
    back: function () { if (cur.ui.k > 0) { cur.ui.k--; return true; } return false; }
  };

  /* We do: build the coded word, with a trail to walk back */
  TYPES.build = {
    check: true,
    coach: function () { return cur.ui.shown ? SHOWN : cur.ui.done ? 'You built it! Press Next.' : 'Pick a letter for each box. Then Check.'; },
    draw: function () {
      var sc = cur.sc, ui = cur.ui;
      ui.got = ui.got || [];
      var n = ui.got.length, src = sc.from[n], opts = [];
      if (src) {
        var right = App.shiftLetter(src, sc.key);
        opts = [right, App.shiftLetter(right, -1), App.shiftLetter(right, 1), App.shiftLetter(src, -sc.key)];
        opts = opts.filter(function (x, i) { return opts.indexOf(x) === i; }).sort();
      }
      var ruler = '<div class="ruler">' + App.ABC.split('').map(function (c) {
        var cls = c === src ? 'from' : '';
        if (ui.showPath && src) { var d = (App.ABC.indexOf(c) - App.ABC.indexOf(src) + 26) % 26; if (d > 0 && d <= sc.key) cls = 'hopd'; }
        return '<span class="' + cls + '">' + c + '</span>';
      }).join('') + '</div>';
      host.innerHTML = '<div class="build"><p class="build__key">Key ' + sc.key + ' &middot; move forward</p>' + ruler +
        '<div class="build__row">' + sc.from.split('').map(function (c, i) {
          var bad = ui.bad && ui.bad.indexOf(i) >= 0;
          return '<div class="build__col"><span class="tile tile--plain">' + c + '</span><span class="build__arrow">&#8595;</span>' +
            '<button type="button" class="slot' + (ui.got[i] ? ' is-full' : '') + (bad ? ' is-no' : '') + (ui.done ? ' is-ok' : '') + '" data-back="' + i + '"' + (ui.got[i] && !ui.done ? '' : ' disabled') + ' aria-label="Box ' + (i + 1) + '">' + (ui.got[i] || '?') + '</button></div>';
        }).join('') + '</div>' +
        '<div class="build__pick">' + (ui.done ? '' : opts.map(function (o) { return '<button type="button" class="card tilebtn" data-l="' + o + '">' + o + '</button>'; }).join('')) +
        (n && !ui.done ? '<button type="button" class="card undo" data-undo>' + A.ico.undo + ' Undo</button>' : '') + '</div></div>';
      $$('[data-l]', host).forEach(function (b) { b.onclick = function () { ui.got.push(b.dataset.l); ui.bad = null; ui.showPath = false; App.sfx('pop'); redraw(); }; });
      var u = $('[data-undo]', host); if (u) u.onclick = function () { ui.got.pop(); ui.bad = null; redraw(); coach('Undone. Try that box again.'); };
      $$('[data-back]', host).forEach(function (b) { b.onclick = function () { ui.got = ui.got.slice(0, +b.dataset.back); ui.bad = null; redraw(); coach('You walked back. Carry on from here.'); }; });
    },
    canCheck: function () { return !cur.ui.done && (cur.ui.got || []).length === cur.sc.from.length; },
    check: function () {
      var sc = cur.sc, ui = cur.ui, bad = [];
      ui.got.forEach(function (c, i) { if (c !== sc.answer[i]) bad.push(i); });
      if (!bad.length) { ui.done = true; ui.bad = null; App.sfx('ok'); redraw(); App.burst($('.build__row', host), 14); coach(sc.from + ' is now ' + sc.answer + '. Decode goes back ' + sc.key + '.', 'ok'); }
      else if (missed(function () { ui.got = sc.answer.split(''); ui.bad = null; }, sc.from + ' is ' + sc.answer + '.')) App.sfx('no');
      else { ui.bad = bad; App.sfx('no'); redraw(); coach('Box ' + (bad[0] + 1) + ': count ' + sc.key + ' from ' + sc.from[bad[0]] + '. Tap it to go back.', 'no'); }
    },
    hint: function () { cur.ui.showPath = true; redraw(); coach(cur.sc.hint); },
    ready: function () { return !!cur.ui.done; }
  };

  /* tap the first and last letter of a hidden name */
  TYPES.span = {
    check: true,
    coach: function () { return assessing() ? 'Tap the first and last letter.' : cur.ui.shown ? SHOWN : cur.ui.done ? 'Found it! Press Next.' : 'Tap the first letter, then the last.'; },
    draw: function () {
      var sc = cur.sc, ui = cur.ui, sel = assessing() ? (iaResp(sc) || []) : (ui.sel || []);
      var lo = sel.length === 2 ? Math.min(sel[0], sel[1]) : sel[0], hi = sel.length === 2 ? Math.max(sel[0], sel[1]) : sel[0];
      var picked = sel.length ? sc.letters.slice(lo, hi + 1) : '';
      host.innerHTML = '<div class="span">' + missionHead(sc) + noteBox(sc) + '<div class="train">' + sc.letters.split('').map(function (c, i) {
        return '<button type="button" class="car' + (sel.length && i >= lo && i <= hi ? ' is-sel' : '') + '" data-i="' + i + '">' + c + '</button>';
      }).join('') + '</div><p class="span__got">You picked: <b>' + (sel.length === 2 ? picked : sel.length ? picked + ' &hellip;' : '&ndash;') + '</b></p></div>';
      $$('[data-i]', host).forEach(function (b) {
        b.onclick = function () {
          if (ui.done) return;
          var next = sel.length === 1 ? [sel[0], +b.dataset.i] : [+b.dataset.i];
          App.sfx('pop');
          if (assessing()) setResp(sc, next); else ui.sel = next;
          redraw();
        };
      });
    },
    canCheck: function () { return !cur.ui.done && (cur.ui.sel || []).length === 2; },
    check: function () {
      var sc = cur.sc, ui = cur.ui, a = Math.min.apply(null, ui.sel), b = Math.max.apply(null, ui.sel), got = sc.letters.slice(a, b + 1);
      if (got === sc.word) { ui.done = true; App.sfx('ok'); redraw(); App.burst($('.car.is-sel', host), 14); coach('Yes! ' + sc.word + ' is hiding there, letters touching.', 'ok'); }
      else if (missed(function () { var at = sc.letters.indexOf(sc.word); ui.sel = [at, at + sc.word.length - 1]; }, sc.word + ' is lit up.')) App.sfx('no');
      else { App.sfx('no'); ui.sel = []; redraw(); coach('That reads ' + got + '. Find ' + sc.word + ' from its first letter.', 'no'); }
    },
    hint: function () {
      var at = cur.sc.letters.indexOf(cur.sc.word);
      cur.ui.sel = [at]; redraw(); coach('It starts here. Tap its last letter.');
    },
    ready: function () { return assessing() || !!cur.ui.done; }
  };

  /* arrange cards: tap to place, tap a placed card to take it back */
  TYPES.order = {
    check: true,
    coach: function () { return cur.ui.shown ? SHOWN : cur.ui.done ? 'Right order! Press Next.' : 'Tap cards in order. Tap a box to undo.'; },
    draw: function () {
      var sc = cur.sc, ui = cur.ui;
      ui.slots = ui.slots || sc.items.map(function () { return null; });
      host.innerHTML = '<div class="order"><div class="order__pool">' + sc.items.map(function (w) {
        return '<button type="button" class="card wcardbtn" data-w="' + w + '"' + (ui.slots.indexOf(w) >= 0 ? ' disabled' : '') + '>' + w + '</button>';
      }).join('') + '</div><div class="order__slots">' + ui.slots.map(function (w, i) {
        return '<div class="order__col"><span>' + (i + 1) + '</span><button type="button" class="slot slot--wide' + (w ? ' is-full' : '') + (ui.done ? ' is-ok' : (ui.bad || []).indexOf(i) >= 0 ? ' is-no' : '') + '" data-s="' + i + '"' + (ui.done ? ' disabled' : '') + '>' + (w || '') + '</button></div>';
      }).join('') + '</div></div>';
      $$('[data-w]', host).forEach(function (b) { b.onclick = function () { var at = ui.slots.indexOf(null); if (at >= 0) { ui.slots[at] = b.dataset.w; ui.bad = null; App.sfx('pop'); redraw(); } }; });
      $$('[data-s]', host).forEach(function (b) { b.onclick = function () { if (ui.slots[+b.dataset.s]) { ui.slots[+b.dataset.s] = null; ui.bad = null; redraw(); coach('Taken back. Place it again.'); } }; });
    },
    canCheck: function () { return !cur.ui.done && (cur.ui.slots || [null]).indexOf(null) < 0; },
    check: function () {
      var sc = cur.sc, ui = cur.ui, bad = [];
      ui.slots.forEach(function (w, i) { if (w !== sc.answer[i]) bad.push(i); });
      if (!bad.length) { ui.done = true; App.sfx('ok'); redraw(); App.burst($('.order__slots', host), 14); coach('Yes! ' + sc.answer.join(', ') + '.', 'ok'); }
      else if (missed(function () { ui.slots = sc.answer.slice(); ui.bad = null; }, sc.answer.join(', ') + '.')) App.sfx('no');
      else { ui.bad = bad; App.sfx('no'); redraw(); coach('Box ' + (bad[0] + 1) + ' is not right. ' + sc.hint, 'no'); }
    },
    ready: function () { return !!cur.ui.done; }
  };

  /* keep the circle letters, then spell the word */
  TYPES.filter = {
    check: true,
    coach: function () { return cur.ui.shown ? SHOWN : cur.ui.done ? 'You built it! Press Next.' : 'Tap circles. Then tap letters to spell.'; },
    draw: function () {
      var sc = cur.sc, ui = cur.ui;
      ui.kept = ui.kept || []; ui.word = ui.word || [];
      host.innerHTML = '<div class="filter"><div class="shapes shapes--row">' + sc.tiles.map(function (t, i) {
        return '<button type="button" class="shapebtn' + (ui.kept.indexOf(i) >= 0 ? ' is-sel' : '') + '" data-t="' + i + '" aria-label="' + t[0] + ' in a ' + t[1] + '">' + A.shape(t[1], t[0]) + '</button>';
      }).join('') + '</div><p class="filter__lab">Kept letters</p><div class="filter__bank">' + (ui.kept.length ? ui.kept.map(function (i) {
        return '<button type="button" class="card tilebtn" data-k="' + i + '"' + (ui.word.indexOf(i) >= 0 ? ' disabled' : '') + '>' + sc.tiles[i][0] + '</button>';
      }).join('') : '<span class="filter__empty">none yet</span>') + '</div><div class="filter__word">' + sc.word.split('').map(function (c, j) {
        var i = ui.word[j];
        return '<button type="button" class="slot' + (i != null ? ' is-full' : '') + (ui.done ? ' is-ok' : '') + '" data-u="' + j + '"' + (i != null && !ui.done ? '' : ' disabled') + '>' + (i != null ? sc.tiles[i][0] : '?') + '</button>';
      }).join('') + '</div></div>';
      $$('[data-t]', host).forEach(function (b) {
        b.onclick = function () {
          if (ui.done) return;
          var i = +b.dataset.t, at = ui.kept.indexOf(i);
          if (at >= 0) { ui.kept.splice(at, 1); ui.word = ui.word.filter(function (x) { return x !== i; }); } else ui.kept.push(i);
          App.sfx('pop'); redraw();
        };
      });
      $$('[data-k]', host).forEach(function (b) { b.onclick = function () { if (ui.word.length < sc.word.length) { ui.word.push(+b.dataset.k); App.sfx('pop'); redraw(); } }; });
      $$('[data-u]', host).forEach(function (b) { b.onclick = function () { ui.word.splice(+b.dataset.u, 1); redraw(); }; });
    },
    canCheck: function () { return !cur.ui.done && (cur.ui.word || []).length === cur.sc.word.length; },
    check: function () {
      var sc = cur.sc, ui = cur.ui;
      var odd = ui.kept.filter(function (i) { return sc.tiles[i][1] !== 'circle'; });
      var got = ui.word.map(function (i) { return sc.tiles[i][0]; }).join('');
      var wrong = odd.length || got !== sc.word;
      if (wrong && missed(function () {
        ui.kept = []; sc.tiles.forEach(function (t, i) { if (t[1] === 'circle') ui.kept.push(i); });
        var free = ui.kept.slice();
        ui.word = sc.word.split('').map(function (c) { var k = free.filter(function (i) { return sc.tiles[i][0] === c; })[0]; free.splice(free.indexOf(k), 1); return k; });
      }, 'Circle letters spell ' + sc.word + '.')) App.sfx('no');
      else if (odd.length) { App.sfx('no'); coach(sc.tiles[odd[0]][0] + ' is not in a circle. Tap it again to remove.', 'no'); }
      else if (got !== sc.word) { App.sfx('no'); ui.word = []; redraw(); coach('That spells ' + got + '. Spell ' + sc.word + ' in order.', 'no'); }
      else { ui.done = true; App.sfx('ok'); redraw(); App.burst($('.filter__word', host), 14); coach('Yes! Circle letters spell ' + sc.word + '.', 'ok'); }
    },
    ready: function () { return !!cur.ui.done; }
  };

  /* choose one picture card: guided, scored or assessment */
  TYPES.pick = {
    check: true,
    coach: function () {
      var sc = cur.sc;
      if (assessing()) return 'Tap your choice. You may change it.';
      if (sc.scored ? item(sc).done : cur.ui.done) return 'Done. Press Next.';
      return 'Tap a card, then press Check.';
    },
    draw: function () {
      var sc = cur.sc, ui = cur.ui, ia = assessing(), it = sc.scored ? item(sc) : null;
      var done = ia ? false : it ? it.done : !!ui.done;
      var sel = ia ? iaResp(sc) : ui.sel;
      var tried = it ? it.wrong.map(Number) : (ui.wrong || []);
      var tool = sc.visual && sc.visual.kind === 'shapes';
      var vis = sc.visual ? A.visual(sc.visual) : '';
      if (sc.visual && sc.visual.kind === 'ring') vis = '<div class="ringbox ringbox--sm">' + A.wheel(0, sc.visual.n) + '</div>';
      host.innerHTML = '<div class="pick' + (vis ? '' : ' pick--novis') + '">' + missionHead(sc) + noteBox(sc) + (sc.scored ? tryBar(sc) : '') +
        (vis ? '<div class="pick__vis">' + vis + (tool ? '<p class="collected">Collected: <b></b></p>' : '') + '</div>' : '') +
        '<div class="pick__opts pick__opts--' + (sc.style || 'card') + '">' + sc.opts.map(function (o, i) {
          var cls = '';
          if (done && i === sc.a) cls = ' is-ok';
          else if (!ia && tried.indexOf(i) >= 0) cls = ' is-no';
          else if (sel === i) cls = ' is-sel';
          return '<button type="button" class="card opt' + cls + '" data-i="' + i + '" aria-label="' + optName(sc, i) + '" aria-pressed="' + (sel === i) + '"' + (done ? ' disabled' : '') + '>' + optHTML(o) + '</button>';
        }).join('') + '</div></div>';
      $$('[data-i]', host).forEach(function (b) {
        b.onclick = function () {
          App.sfx('pop');
          if (ia) setResp(sc, +b.dataset.i); else ui.sel = +b.dataset.i;
          redraw();
        };
      });
      if (tool) { /* tap shapes to collect their letters */
        var got = ui.col || (ui.col = []);
        var write = function () { $('.collected b', host).textContent = got.length ? got.map(function (i) { return sc.visual.tiles[i][0]; }).join('  ') : 'tap shapes'; };
        $$('.pick__vis .shapes span', host).forEach(function (s, i) {
          s.tabIndex = 0; s.setAttribute('role', 'button'); s.classList.toggle('is-sel', got.indexOf(i) >= 0);
          s.onclick = function () { var at = got.indexOf(i); if (at >= 0) got.splice(at, 1); else got.push(i); s.classList.toggle('is-sel', at < 0); App.sfx('pop'); write(); App.save(); };
          s.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); s.onclick(); } };
        });
        write();
      }
    },
    canCheck: function () { var sc = cur.sc; return !(sc.scored ? item(sc).done : cur.ui.done) && cur.ui.sel != null && !(sc.scored && item(sc).wrong.indexOf(String(cur.ui.sel)) >= 0); },
    check: function () {
      var sc = cur.sc, ui = cur.ui, i = ui.sel, ok = i === sc.a;
      if (sc.scored) {
        var v = judge(sc, i, ok);
        if (v !== 'right') ui.sel = null;
        redraw(); feedback(sc, v, sc.wrong[i], $('.opt.is-ok', host));
      } else if (ok) { ui.done = true; App.sfx('ok'); redraw(); App.burst($('.opt.is-ok', host), 14); coach(sc.right || 'Yes!', 'ok'); }
      else {
        ui.wrong = ui.wrong || []; ui.wrong.push(i); ui.sel = null; App.sfx('no');
        if (ui.wrong.length >= 2) { ui.done = true; redraw(); coach('Look at the green card. ' + (sc.right || ''), 'no'); }
        else { redraw(); coach(sc.wrong[i] + ' Try once more.', 'no'); }
      }
    },
    hint: function () { coach(cur.sc.hint); },
    ready: function () { return assessing() || (cur.sc.scored ? item(cur.sc).done : !!cur.ui.done); }
  };

  TYPES.multi = {
    check: true,
    coach: function () { return assessing() ? 'Tap all that fit. Tap again to undo.' : cur.ui.done ? 'Done. Press Next.' : 'Tap all that fit, then Check.'; },
    draw: function () {
      var sc = cur.sc, ui = cur.ui, ia = assessing();
      var sel = ia ? (iaResp(sc) || []) : (ui.sel || []);
      host.innerHTML = '<div class="pick pick--novis">' + missionHead(sc) + noteBox(sc) + (sc.bonus ? '<p class="bonus">Thinking Spot &middot; no stars, just for fun</p>' : '') +
        '<div class="pick__opts pick__opts--' + (sc.style || 'card') + ' pick__opts--multi">' + sc.opts.map(function (o, i) {
          var cls = ui.done ? (sc.a.indexOf(i) >= 0 ? ' is-ok' : '') : sel.indexOf(i) >= 0 ? ' is-sel' : '';
          return '<button type="button" class="card opt' + cls + '" data-i="' + i + '" aria-pressed="' + (sel.indexOf(i) >= 0) + '"' + (ui.done ? ' disabled' : '') + '><span class="opt__text">' + o + '</span></button>';
        }).join('') + '</div></div>';
      $$('[data-i]', host).forEach(function (b) {
        b.onclick = function () {
          var i = +b.dataset.i, next = sel.slice(), at = next.indexOf(i);
          if (at >= 0) next.splice(at, 1); else next.push(i);
          next.sort(function (x, y) { return x - y; });
          App.sfx('pop');
          if (ia) setResp(sc, next); else ui.sel = next;
          redraw();
        };
      });
    },
    canCheck: function () { return !cur.ui.done && (cur.ui.sel || []).length > 0; },
    check: function () {
      var sc = cur.sc, ui = cur.ui;
      var extra = ui.sel.filter(function (i) { return sc.a.indexOf(i) < 0; });
      if (sortedSame(ui.sel, sc.a)) { ui.done = true; App.sfx('ok'); redraw(); App.burst($('.opt.is-ok', host), 14); coach(sc.right, 'ok'); return; }
      ui.tries = (ui.tries || 0) + 1; App.sfx('no');
      if (ui.tries >= MAX_WRONG) { ui.done = ui.shown = true; redraw(); coach('The green cards are right. ' + sc.right + ' Press Next.', 'no'); }
      else if (extra.length) coach(sc.opts[extra[0]] + ' does not fit. Tap it to take it back.', 'no');
      else coach('Good so far. Find ' + (sc.a.length - ui.sel.length) + ' more.', 'no');
    },
    hint: function () { coach(cur.sc.hint); },
    ready: function () { return assessing() || !!cur.ui.done; }
  };

  TYPES.dial = {
    check: true,
    coach: function () { return assessing() ? 'Set the dial. You may change it.' : item(cur.sc).done ? 'Done. Press Next.' : 'Set the key, then press Check.'; },
    draw: function () {
      var sc = cur.sc, ia = assessing(), it = ia ? null : item(sc);
      var k = ia ? iaResp(sc) : (it.done ? sc.a : cur.ui.k);
      var shown = k == null ? 0 : k;
      host.innerHTML = '<div class="dial">' + missionHead(sc) + (ia ? '' : tryBar(sc)) +
        '<div class="pair pair--row"><div class="pair__row">' + A.tiles(sc.plain, 'tile--plain') + '</div><span class="arrow">&#8594;</span><div class="pair__row">' + A.tiles(sc.coded, 'tile--code') + '</div></div>' +
        '<div class="dial__ctl' + (sc.prop === 'chest' ? ' dial__ctl--chest' : '') + '">' +
        '<button type="button" class="card card--round" data-d="-1" aria-label="One less"' + (it && it.done ? ' disabled' : '') + '>&minus;</button>' +
        '<output class="dial__num' + (it && it.done ? ' is-ok' : '') + '" aria-label="Key">' + (k == null ? '?' : shown) + '</output>' +
        '<button type="button" class="card card--round" data-d="1" aria-label="One more"' + (it && it.done ? ' disabled' : '') + '>+</button></div>' +
        '<div class="ruler">' + App.ABC.split('').map(function (c) { return '<span class="' + (c === sc.plain[0] ? 'from' : c === sc.coded[0] ? 'to' : '') + '">' + c + '</span>'; }).join('') + '</div></div>';
      $$('[data-d]', host).forEach(function (b) {
        b.onclick = function () {
          var v = (shown + +b.dataset.d + 26) % 26;
          App.sfx('pop');
          if (ia) setResp(sc, v); else cur.ui.k = v;
          redraw();
        };
      });
    },
    canCheck: function () { var it = item(cur.sc); return !it.done && cur.ui.k > 0; },
    check: function () {
      var sc = cur.sc, k = cur.ui.k, v = judge(sc, k, k === sc.a);
      redraw();
      feedback(sc, v, 'Key ' + k + ' makes ' + App.shiftWord(sc.plain, k) + ', not ' + sc.coded + '.', $('.dial__num', host));
    },
    hint: function () { coach(cur.sc.hint); },
    ready: function () { return assessing() || item(cur.sc).done; }
  };

  TYPES.confidence = {
    coach: function () { return App.S.confidence ? 'Thank you! Press Next.' : 'Pick one face.'; },
    draw: function () {
      var faces = [['Need help', 'M22 48q14-12 28 0'], ['Getting there', 'M22 46h28'], ['Ready', 'M20 40q16 20 32 0']];
      host.innerHTML = A.scene('square') + '<div class="faces">' + faces.map(function (f) {
        return '<button type="button" class="card face' + (App.S.confidence === f[0] ? ' is-sel' : '') + '" data-f="' + f[0] + '"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="33" fill="#ffd75e"/><circle cx="25" cy="28" r="4"/><circle cx="47" cy="28" r="4"/><path d="' + f[1] + '" fill="none" stroke="#231f20" stroke-width="4" stroke-linecap="round"/></svg>' + f[0] + '</button>';
      }).join('') + '</div>';
      $$('[data-f]', host).forEach(function (b) { b.onclick = function () { App.S.confidence = b.dataset.f; App.sfx('ok'); redraw(); }; });
    },
    ready: function () { return !!App.S.confidence; }
  };

  function scoredScreens(st) { return st.screens.filter(function (s) { return s.scored; }); }
  function band(p) { return p >= 0.9 ? 'Master' : p >= 0.7 ? 'Builder' : 'Explorer'; }

  /* result record in the shape the development ask describes (CT-1205).
     Nothing is sent anywhere; an LMS adapter can read App.S.results. */
  function record(st, extra) {
    if (App.S.results[st.id]) return; /* first submission only */
    var items = scoredScreens(st).map(function (s) { var it = item(s); return { qid: s.qid, ctSkill: App.SKILLS[s.skill], bloom: s.bloom, response: it.response, attempts: it.tries, correct: it.correct, revealed: !it.correct }; });
    var r = { schema: 'ulipsu.ct-result.v1', ilmId: 'CT_G3_01', classId: st.id, grade: 3, submittedAt: new Date().toISOString(), completion: 'completed', items: items, selfCheck: st.id === 'Cc' ? App.S.confidence : null };
    if (extra) Object.keys(extra).forEach(function (k) { r[k] = extra[k]; });
    App.S.results[st.id] = r;
  }
  function finishStation(st) {
    if (App.S.done[st.id]) return false;
    App.S.done[st.id] = true;
    var sc = scoredScreens(st);
    if (sc.length) {
      var pts = sc.reduce(function (a, s) { return a + item(s).pts; }, 0) / sc.length;
      record(st, { score: { points: Math.round(pts * 1000), max: 1000, percent: Math.round(pts * 1000) / 10 } });
    } else record(st);
    if (App.STATIONS.every(function (s) { return App.S.done[s.id]; })) award('hero');
    return true;
  }

  TYPES.end = {
    coach: function () { return 'Press Next to see your course.'; },
    draw: function () {
      var sc = cur.sc, st = cur.st, first = finishStation(st), list = scoredScreens(st);
      var res = App.S.results[st.id], solved = list.filter(function (s) { return item(s).correct; }).length;
      var badges = C.levelsOf(st).map(function (l) { return l.id; }).filter(function (b) { return App.S.badges[b]; });
      host.innerHTML = A.scene('party') + '<div class="endcard">' + A.lantern(st.colour, true, 110) + '<h2>' + sc.task + '</h2><p>' + sc.text + '</p>' +
        (list.length ? '<p class="endcard__score">Items solved: <b>' + solved + ' of ' + list.length + '</b> &middot; Level: <b>' + band(res.score.percent / 100) + '</b></p>' : '<p class="endcard__score">Station complete!</p>') +
        (badges.length ? '<div class="badges">' + badges.map(C.coin).join('') + '</div>' : '') +
        (sc.extra ? '<p class="endcard__extra">' + sc.extra + '</p>' : '') + '<p class="small">Made for learning.</p></div>';
      if (first) { App.confetti(90); App.sfx('win'); }
      show(btnBack, false);
    }
  };

  /* ---------- assessment ---------- */
  function missions(st) { return st.screens.filter(function (s) { return s.mission; }); }
  function answered(sc) {
    var r = iaResp(sc);
    if (r == null) return false;
    return sc.type === 'span' ? r.length === 2 : sc.type === 'dial' ? r > 0 : true;
  }
  function isRight(sc) {
    if (!answered(sc)) return false;
    var r = iaResp(sc);
    if (sc.type === 'span') return sc.letters.slice(Math.min(r[0], r[1]), Math.max(r[0], r[1]) + 1) === sc.word;
    if (sc.type === 'multi') return sortedSame(r, sc.a);
    return r === sc.a;
  }
  function answerText(sc, r) {
    if (r == null) return 'No answer';
    if (sc.type === 'span') return r.length === 2 ? sc.letters.slice(Math.min(r[0], r[1]), Math.max(r[0], r[1]) + 1) : 'No answer';
    if (sc.type === 'dial') return 'Key ' + r;
    if (sc.type === 'multi') return r.map(function (i) { return sc.opts[i]; }).join(', ');
    return optName(sc, r);
  }
  function correctText(sc) { return sc.type === 'span' ? sc.word : sc.type === 'dial' ? 'Key ' + sc.a : sc.type === 'multi' ? answerText(sc, sc.a) : optName(sc, sc.a); }

  TYPES.iaIntro = {
    coach: function () { return 'No hints here. You can do it!'; },
    draw: function () {
      host.innerHTML = A.scene('gate') + '<div class="endcard"><h2>' + missions(cur.st).length + ' missions, 1 gate</h2><div class="mlist">' + missions(cur.st).map(function (m, i) { return '<span>' + A.lantern('#f6a800', false, 34) + (i + 1) + '. ' + m.mission + '</span>'; }).join('') + '</div><p>Change answers any time. Open the gate at the end.</p></div>';
    }
  };

  TYPES.gate = {
    check: true, checkLabel: 'Open Gate',
    coach: function () { return 'Tap a mission to go back to it.'; },
    draw: function () {
      var list = missions(cur.st);
      host.innerHTML = A.scene('gate') + '<div class="endcard"><h2>Your missions</h2><div class="mlist mlist--btn">' + list.map(function (m) {
        var done = answered(m);
        return '<button type="button" class="card' + (done ? ' is-sel' : '') + '" data-m="' + m.id + '">' + A.lantern('#f6a800', done, 34) + '<span>' + m.mission + '<small>' + (done ? 'Answered' : 'Not yet') + '</small></span></button>';
      }).join('') + '</div></div>';
      $$('[data-m]', host).forEach(function (b) { b.onclick = function () { go(cur.st.id, cur.st.screens.map(function (s) { return s.id; }).indexOf(b.dataset.m)); }; });
    },
    canCheck: function () { return true; },
    check: function () {
      var missing = missions(cur.st).filter(function (m) { return !answered(m); }).length;
      if (missing && !cur.armed) { cur.armed = true; coach(missing + ' not answered. Press Open Gate again to finish.', 'no'); return; }
      var list = missions(cur.st), score = list.filter(isRight).length;
      App.S.ia.submitted = true;
      record(cur.st, { score: { points: score, max: list.length, percent: Math.round(score / list.length * 1000) / 10 },
        items: list.map(function (m) { return { qid: m.qid, ctSkill: App.SKILLS[m.skill], bloom: m.bloom, response: iaResp(m), attempts: 1, correct: isRight(m), revealed: false }; }) });
      App.S.done.IA = true;
      if (App.STATIONS.every(function (s) { return App.S.done[s.id]; })) award('hero');
      App.sfx('win'); App.confetti(120);
      go('IA', cur.st.screens.length - 1);
    },
    ready: function () { return false; }
  };

  TYPES.report = {
    coach: function () { return 'Tap a mission to see the path.'; },
    draw: function () {
      var list = missions(cur.st), score = list.filter(isRight).length;
      function group(keyOf) {
        var g = {};
        list.forEach(function (m) { var k = keyOf(m); g[k] = g[k] || [0, 0]; g[k][1]++; if (isRight(m)) g[k][0]++; });
        return Object.keys(g).map(function (k) { return '<li><span>' + k + '</span><b>' + g[k][0] + ' / ' + g[k][1] + '</b></li>'; }).join('');
      }
      host.innerHTML = '<div class="report"><div class="report__sum">' + A.lantern('#8a3fc4', true, 76) + '<p class="report__score">' + score + ' / ' + list.length + '</p><p>' + Math.round(score / list.length * 100) + '% &middot; ' + band(score / list.length) + '</p>' +
        '<ul>' + group(function (m) { return App.SKILLS[m.skill]; }) + '</ul><ul>' + group(function (m) { return 'Bloom: ' + m.bloom; }) + '</ul>' +
        (App.S.badges.hero ? '<div class="badges">' + C.coin('hero') + '</div>' : '') + '<p class="small">Made for learning.</p></div>' +
        '<div class="report__list">' + list.map(function (m, i) {
          var ok = isRight(m);
          return '<button type="button" class="card rrow ' + (ok ? 'is-ok' : 'is-no') + '" data-i="' + i + '"><i>' + (ok ? '&#10003;' : '&#10007;') + '</i><span><b>' + m.mission + '</b>You: ' + answerText(m, iaResp(m)) + '<br>Answer: ' + correctText(m) + '</span></button>';
        }).join('') + '</div></div>';
      if (!App.S.prize) { App.S.prize = true; App.save(); C.grandPrize(score, list.length); }
      $$('[data-i]', host).forEach(function (b) { b.onclick = function () { var m = list[+b.dataset.i]; showPath(m.mission, m.work.concat(['Answer: ' + correctText(m)])); }; });
    }
  };

  /* =========================================================
     title, map and navigation
     ========================================================= */
  function full(on) { ws.classList.toggle('is-full', on); }
  function clearSpots() { $$('.spot').forEach(function (e) { e.classList.remove('spot'); }); }
  function resetButtons() {
    App.Sync.stop();
    clearSpots();
    show(btnBack, true); show(btnNext, true); show(btnCheck, false); show(btnHint, false); show(btnSay, false); show($('#coach'), true);
    btnNext.disabled = false; btnBack.disabled = false; btnCheck.disabled = false; btnNext.classList.remove('is-ready');
    nextLabel.textContent = 'Next';
    btnCheck.innerHTML = A.ico.check + ' Check';
    $$('.modal.path').forEach(function (m) { m.remove(); });
  }
  function drawStages() {
    /* a progress strip only: stations are opened from the map */
    stagesEl.innerHTML = App.STATIONS.map(function (s, i) {
      var done = !!App.S.done[s.id], here = !!cur && cur.st.id === s.id;
      var state = here ? 'you are here' : done ? 'done' : unlocked(i) ? 'open' : 'locked';
      return '<li class="stg' + (done ? ' is-done' : '') + (here ? ' is-current' : '') + (unlocked(i) ? '' : ' is-locked') + '" aria-label="' + s.name + ', ' + state + '"><span class="stg__ico">' + A.chip(s.id) + '</span><span class="stg__name">' + s.name + '</span>' + (done ? '<b class="stg__tick">&#10003;</b>' : '') + '</li>';
    }).join('');
  }

  function showTitle() {
    cur = null; App.stopVoice(); resetButtons(); full(true);
    App.S.view = 'title'; App.save();
    var started = Object.keys(App.S.pos).length > 0;
    var n = 0;
    var word = function (w) { return '<span class="title__word">' + w.split('').map(function (c) { return '<i style="--n:' + n++ + '">' + c + '</i>'; }).join('') + '</span>'; };
    host.innerHTML = A.festival() + '<div class="title"><div class="title__owl">' + A.owl() + '</div><div class="tboard"><h2 aria-label="Lantern Festival">' + word('Lantern') + word('Festival') + '</h2><p>Fix the mixed-up names!</p></div><button type="button" class="btn btn--big" id="btnStart">' + (started ? 'Keep playing' : 'Start') + '</button></div>';
    show(btnBack, false); show(btnNext, false); show($('#coach'), false);
    $('#btnStart').onclick = function () { App.sfx('pop'); if (started) showMap(); else openStation('Ci'); };
  }

  function showMap() {
    cur = null; App.stopVoice(); resetButtons(); full(true);
    App.S.view = 'map'; App.save();
    show(btnBack, false); show(btnNext, false); show($('#coach'), false);
    C.home(host);
  }
  function showClass(st) {
    cur = null; App.stopVoice(); resetButtons(); full(true);
    App.S.view = 'class'; App.S.st = st.id; App.save();
    show(btnBack, false); show(btnNext, false); show($('#coach'), false);
    C.classPage(host, st);
  }

  /* a finished class without levels stays closed; the Grand Gate still opens its report */
  function closed(id) { var st = station(id); return !!App.S.done[id] && !st.assess && !st.levels; }

  function openStation(id) {
    if (!unlocked(stationIndex(id)) || closed(id)) return;
    var st = station(id);
    if (st.levels) return showClass(st);
    if (st.assess && App.S.ia.submitted) return go(id, st.screens.length - 1);
    go(id, App.S.pos[id] || 0);
  }
  function openLevel(st, l) {
    if (!C.lvOpen(st, l) || C.lvDone(l)) return;
    var p = App.S.pos[l.id];
    go(st.id, p == null ? C.index(st, l.first) : p);
  }
  function finishLevel(st, l) {
    var slips = App.S.slips[l.id] || 0;
    App.S.lv[l.id] = C.starsFor(slips);
    App.S.badges[l.id] = true;
    delete App.S.pos[l.id];
    if (st.levels.every(C.lvDone)) finishStation(st);
    showClass(st);
    C.levelComplete(st, l, slips);
  }

  /* the header of a lesson: which level, what kind of step, how far along */
  var KIND = { story: 'Story', tour: 'Learn', journey: 'Learn', howto: 'Learn', teach: 'Learn', ido: 'Watch', reflect: 'Think', confidence: 'Think', end: 'Finish', iaIntro: 'Assessment', gate: 'Assessment', report: 'Report' };
  function drawHead() {
    var sc = cur.sc, st = cur.st, l = cur.level;
    var kind = st.assess ? (sc.mission ? 'Mission' : KIND[sc.type]) : sc.scored ? 'Your turn' : KIND[sc.type] || 'Try together';
    taskText.innerHTML = '<span class="chip chip--' + kind.split(' ')[0].toLowerCase() + '">' + kind + '</span> ' + sc.task;
    if (l) {
      var a = C.index(st, l.first), b = C.index(st, l.last), dots = '';
      for (var i = a; i <= b; i++) dots += '<i class="' + (i < App.S.i ? 'was' : i === App.S.i ? 'now' : '') + '"></i>';
      stagesEl.innerHTML = '<li class="lvhead"><b>Level ' + l.n + ' &middot; ' + l.name + '</b><span class="lvhead__dots">' + dots + '</span></li>';
    }
  }
  /* assessment: the road of ten posts sits above every mission */
  function decorateRoad() {
    var st = cur.st, sc = cur.sc;
    if (!st.assess || !sc.mission) return;
    var done = answered(sc), fresh = done && !cur.wasAnswered;
    cur.wasAnswered = done;
    var body = App.el('div', 'mbody');
    while (host.firstChild) body.appendChild(host.firstChild);
    host.innerHTML = C.road(st, sc, missions(st), answered, fresh);
    host.appendChild(body);
    $$('[data-go]', host).forEach(function (b) { b.onclick = function () { if (!cur.listening) { App.sfx('pop'); go(st.id, +b.dataset.go); } }; });
  }

  /* Next and Back stay locked until Ollie has finished and the child has had a go */
  var NEEDS_GO = ['teach', 'wheel', 'build', 'span', 'order', 'filter', 'pick', 'multi', 'dial', 'confidence'];
  function attempted() {
    var sc = cur.sc;
    if (NEEDS_GO.indexOf(sc.type) < 0) return true;
    if (assessing()) return answered(sc);
    if (sc.type === 'teach') return !!(cur.ui.done || (cur.ui.wrong || []).length);
    if (sc.type === 'wheel') return (cur.ui.tried || []).length > 0;
    if (sc.type === 'confidence') return !!App.S.confidence;
    if (sc.scored) return item(sc).tries > 0;
    return !!(cur.ui.done || cur.ui.attempted);
  }
  /* plays the screen's voice-over; the first full hearing unlocks the buttons */
  function narrate() {
    var here = cur;
    /* after App.play has set the clip, so the pictures follow it from the first word */
    setTimeout(function () { if (cur === here) App.Sync.start(here.sc.id); }, 0);
    App.play(here.sc.vo ? here.sc.id : null, function () {
      if (cur !== here) return;
      here.ui.heard = true; here.listening = false;
      chrome(); App.save();
    }, function () {
      if (cur === here && here.listening) coach('Tap the speaker to hear Ollie.');
    });
  }

  function redraw() {
    cur.T.draw();
    App.Sync.decorate(cur.sc.id, host);
    decorateRoad();
    chrome();
    App.save();
  }
  function chrome() {
    if (!cur) return;
    var T = cur.T, sc = cur.sc;
    if (sc.scored ? item(sc).done : cur.ui.done === true && sc.type !== 'teach') show(btnHint, false);
    if (T.check && !assessing()) {
      var scoredDone = sc.scored && item(sc).done, resolved = scoredDone || (!sc.scored && cur.ui.done);
      show(btnCheck, !resolved); btnCheck.disabled = !T.canCheck();
    }
    if (sc.type === 'gate') { show(btnCheck, true); btnCheck.textContent = T.checkLabel; show(btnNext, false); }
    var ready = T.ready ? T.ready() : true;
    if (assessing() && sc.mission) ready = answered(sc);
    ready = ready && !cur.listening;
    btnNext.disabled = !ready;
    btnBack.disabled = cur.listening || !attempted();
    var waiting = sc.type === 'tour' || (sc.type === 'ido' && (cur.ui.k || 0) < sc.steps.length - 1);
    btnNext.classList.toggle('is-ready', ready && !waiting && !assessing());
    var p = $('[data-path]', host);
    if (p) p.onclick = function () { showPath('Walk the path', sc.work); };
  }

  function go(id, i) {
    var st = station(id), sc = st.screens[i];
    if (st.assess && App.S.ia.submitted) { i = st.screens.length - 1; sc = st.screens[i]; }
    App.stopVoice();
    App.S.view = 'play'; App.S.st = id; App.S.i = i;
    if (!App.S.done[id]) App.S.pos[id] = i;
    var ui = App.S.ui[sc.id] || (App.S.ui[sc.id] = {});
    var level = C.levelAt(st, i);
    if (level && !C.lvDone(level)) App.S.pos[level.id] = i;
    cur = { sc: sc, st: st, T: TYPES[sc.type], ui: ui, level: level, listening: !!sc.vo && !ui.heard && !App.S.muted };
    cur.wasAnswered = st.assess && !!sc.mission && answered(sc);
    resetButtons(); full(false);
    ws.classList.remove('enter'); void ws.offsetWidth; ws.classList.add('enter');
    host.dataset.theme = cur.st.id;
    clearTimeout(App.enterT); App.enterT = setTimeout(function () { ws.classList.remove('enter'); }, 1400);
    taskText.textContent = sc.task;
    host.className = 'stage-host stage--' + sc.type + (st.assess ? ' is-ia' : '');
    show(btnHint, !!sc.hint && !st.assess && cur.ui.done !== true);
    show(btnSay, !!sc.vo);
    if (i === st.screens.length - 1) nextLabel.textContent = 'Course';
    coach(cur.T.coach ? cur.T.coach() : '');
    drawStages();
    redraw();
    drawStages();
    narrate();
    drawHead();
  }

  function onNext() {
    if (!cur) return;
    App.sfx('pop');
    if (cur.T.next && cur.T.next()) { App.stopVoice(); redraw(); coach(cur.T.coach()); return; }
    if (cur.level && App.S.i === C.index(cur.st, cur.level.last) && !C.lvDone(cur.level)) return finishLevel(cur.st, cur.level);
    if (App.S.i < cur.st.screens.length - 1) return go(cur.st.id, App.S.i + 1);
    if (cur.st.assess) { App.save(); return showMap(); }
    finishStation(cur.st);
    showMap();
  }
  function onBack() {
    if (!cur) return showMap();
    if (cur.T.back && cur.T.back()) { redraw(); coach(cur.T.coach()); return; }
    if (cur.st.assess && App.S.ia.submitted) return showMap();
    if (cur.level) return App.S.i > C.index(cur.st, cur.level.first) ? go(cur.st.id, App.S.i - 1) : showClass(cur.st);
    if (cur.st.levels) return showClass(cur.st);
    if (App.S.i > 0) return go(cur.st.id, App.S.i - 1);
    showMap();
  }

  /* ---------- start ---------- */
  function init() {
    App.nav = { home: showMap, classPage: showClass, level: openLevel, open: openStation, go: go, redraw: redraw,
      host: function () { return host; }, cur: function () { return cur; } };
    Object.keys(C.types).forEach(function (k) { TYPES[k] = C.types[k]; });
    /* every wrong try in a level is one slip; fewer slips win more stars */
    var sfx = App.sfx;
    App.sfx = function (kind) {
      if (kind === 'no' && cur && cur.level) App.S.slips[cur.level.id] = (App.S.slips[cur.level.id] || 0) + 1;
      sfx(kind);
    };
    App.S = App.load();
    host = $('#host'); coachEl = $('#coachText'); coachBox = $('#coach'); btnBack = $('#btnBack'); btnNext = $('#btnNext');
    btnCheck = $('#btnCheck'); btnHint = $('#btnHint'); btnSay = $('#btnSay'); taskText = $('#taskText'); stagesEl = $('#stages');
    nextLabel = $('#nextLabel'); ws = $('#workspace');
    $('#coachFace').innerHTML = A.owl();
    btnHint.innerHTML = A.ico.hint + ' Hint';

    btnNext.onclick = onNext;
    btnBack.onclick = function () { App.sfx('pop'); onBack(); };
    btnCheck.onclick = function () { if (cur && cur.T.check) { cur.ui.attempted = true; cur.T.check(); if (cur) { chrome(); App.save(); drawStages(); } } };
    btnHint.onclick = function () {
      if (!cur || !cur.sc.hint) return;
      if (cur.sc.scored) item(cur.sc).hint = true;
      if (cur.T.hint) cur.T.hint(); else coach(cur.sc.hint);
      chrome(); App.save();
    };
    btnSay.onclick = function () { if (cur) narrate(); };
    document.addEventListener('visibilitychange', function () { if (!document.hidden && cur && cur.listening) narrate(); });

    var help = $('#modalHelp');
    $('#btnHelp').onclick = function () { help.hidden = false; $('#btnHelpClose').focus(); };
    $('#btnHelpClose').onclick = function () { help.hidden = true; $('#btnHelp').focus(); };
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { help.hidden = true; $$('.modal.path').forEach(function (m) { m.remove(); }); }
    });

    var bm = $('#btnMusic'), bs = $('#btnSound');
    function tools() {
      bm.classList.toggle('is-off', !App.S.music);
      bm.setAttribute('aria-pressed', String(!App.S.music));
      bm.setAttribute('aria-label', App.S.music ? 'Turn music off' : 'Turn music on');
      bs.classList.toggle('is-muted', App.S.muted);
      bs.setAttribute('aria-pressed', String(App.S.muted));
      App.syncMusic();
    }
    bm.onclick = function () { App.S.music = !App.S.music; App.save(); tools(); };
    bs.onclick = function () { App.S.muted = !App.S.muted; if (App.S.muted) { App.stopVoice(); if (cur) { cur.listening = false; chrome(); } } App.save(); tools(); };

    var br = $('#btnRestart'), armed = null;
    br.onclick = function () {
      if (armed) {
        clearTimeout(armed); armed = null; br.classList.remove('is-armed');
        var m = App.S.muted, mu = App.S.music;
        App.wipe(); App.S = App.fresh(); App.S.muted = m; App.S.music = mu; App.save(); showTitle();
        return;
      }
      br.classList.add('is-armed');
      armed = setTimeout(function () { armed = null; br.classList.remove('is-armed'); }, 2500);
    };

    window.addEventListener('resize', App.fit);
    App.fit(); tools();
    if (App.S.view === 'play' && station(App.S.st)) go(App.S.st, App.S.i);
    else if (App.S.view === 'class' && station(App.S.st)) showClass(station(App.S.st));
    else if (App.S.view === 'map') showMap();
    else showTitle();
  }
  init();
})();
