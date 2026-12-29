/* ==========================================================
   course.js - the five-class course: home page, class pages,
   levels, coins, the lantern tower and the assessment road.
   app.js calls into this; App.nav holds the ways back.
   ========================================================== */
(function () {
  'use strict';
  var App = window.App, A = App.art, $ = App.$, $$ = App.$$;
  var C = App.Course = {};

  var COL = ['#3d9bff', '#1f9d8b', '#4fb86a', '#f6a800', '#ee7d2d', '#ee2d73'];

  function ico(body) { return '<svg viewBox="0 0 48 48" aria-hidden="true">' + body + '</svg>'; }
  var LINE = 'fill="none" stroke="#3a2a00" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
  var ICONS = {
    L1: ico('<g ' + LINE + '><circle cx="16" cy="24" r="9"/><path d="M25 24h18M36 24v9M43 24v7"/></g>'),
    L2: ico('<g ' + LINE + '><circle cx="21" cy="21" r="13"/><path d="M31 31l11 11"/></g><text x="21" y="26" text-anchor="middle" font-size="13" font-weight="800" fill="#3a2a00">AB</text>'),
    L3: ico('<g ' + LINE + '><circle cx="15" cy="16" r="9"/><rect x="27" y="8" width="15" height="15" rx="2"/><path d="M14 30l11 13H4Z M34 29a8 8 0 1 0 .1 0"/></g>'),
    L4: ico('<g ' + LINE + '><circle cx="24" cy="24" r="17"/><path d="M24 24l9-9M24 9v4M39 24h-4M24 39v-4M9 24h4"/></g>'),
    L5: ico('<g ' + LINE + '><circle cx="14" cy="18" r="9"/><circle cx="34" cy="18" r="9" fill="#3a2a00"/><rect x="8" y="33" width="32" height="10" rx="3"/></g>'),
    L6: ico('<g ' + LINE + '><circle cx="12" cy="14" r="6"/><circle cx="36" cy="14" r="6"/><circle cx="12" cy="36" r="6"/><path d="M36 29l8 14H28Z"/></g>'),
    hero: ico('<path fill="#3a2a00" d="M24 4l6 13 14 2-10 10 3 15-13-7-13 7 3-15L4 19l14-2Z"/>')
  };

  C.levelsOf = function (st) { return st.levels || []; };
  C.all = function () { return App.STATIONS.reduce(function (a, s) { return a.concat(C.levelsOf(s)); }, []); };
  C.index = function (st, id) { return st.screens.map(function (s) { return s.id; }).indexOf(id); };
  C.levelAt = function (st, i) {
    return C.levelsOf(st).filter(function (l) { return i >= C.index(st, l.first) && i <= C.index(st, l.last); })[0] || null;
  };
  C.lvDone = function (l) { return !!App.S.lv[l.id]; };
  C.lvOpen = function (st, l) {
    var list = C.levelsOf(st), k = list.indexOf(l);
    return App.S.unlockAll || k === 0 || C.lvDone(list[k - 1]);
  };
  C.stationOpen = function (k) { return App.S.unlockAll || !App.LOCK_ORDER || k === 0 || !!App.S.done[App.STATIONS[k - 1].id]; };
  C.lanterns = function () { return C.all().filter(C.lvDone).length; };
  C.starsFor = function (slips) { return slips <= 1 ? 3 : slips <= 3 ? 2 : 1; };
  C.iaStars = function () {
    var r = App.S.results.IA;
    if (!r) return 0;
    var p = r.score.points / r.score.max;
    return p >= 0.9 ? 3 : p >= 0.6 ? 2 : 1;
  };

  function stars(n, cls) {
    var s = '', i;
    for (i = 0; i < 3; i++) s += '<i class="' + (i < n ? 'on' : '') + '" style="--d:' + i * 0.25 + 's">&#9733;</i>';
    return '<span class="stars3 ' + (cls || '') + '" role="img" aria-label="' + n + ' of 3 stars">' + s + '</span>';
  }

  /* ---------- coins ---------- */
  C.coin = function (id) {
    var has = !!App.S.badges[id];
    return '<span class="coin' + (has ? ' is-on' : '') + '" title="' + App.BADGES[id].for + '"><span class="coin__disc">' + ICONS[id] + '</span><b>' + App.BADGES[id].name + '</b></span>';
  };
  C.shelf = function () {
    var ids = Object.keys(App.BADGES), got = ids.filter(function (i) { return App.S.badges[i]; }).length;
    return '<div class="coins"><h3>Coin collection <small>' + got + ' of ' + ids.length + '</small></h3><div class="coins__row">' + ids.map(C.coin).join('') + '</div></div>';
  };

  /* ---------- the lantern tower: one lantern for every level ---------- */
  C.tower = function (from) {
    var levels = C.all(), n = C.lanterns(), gate = !!App.S.done.IA;
    var rows = levels.map(function (l, k) {
      var lit = C.lvDone(l), fresh = from != null && lit && k >= from;
      return '<li class="' + (lit ? 'is-lit' : '') + (fresh ? ' is-fresh' : '') + '">' + A.lantern(lit ? COL[k] : '#cfc8de', lit, 40) + '<span>' + l.name + '</span></li>';
    }).reverse().join('');
    var next = levels.filter(function (l) { return !C.lvDone(l); })[0];
    return '<aside class="tower"><div class="tower__gate' + (gate ? ' is-lit' : '') + '">' + A.lantern(gate ? '#ffc53d' : '#cfc8de', gate, 54) + '<span>Grand Gate</span></div><ol>' + rows + '</ol>' +
      '<p class="tower__count"><b>' + n + ' of ' + levels.length + '</b> lanterns lit<small>' + (next ? 'Next: ' + next.name : gate ? 'The gate is open!' : 'Now open the Grand Gate!') + '</small></p></aside>';
  };

  /* ---------- course home ---------- */
  var CARDS = {
    Ci: { name: 'Introduction', sub: 'Meet the secret code' },
    C1: { name: 'Codes and names', sub: 'Levels 1 to 3' },
    C2: { name: 'Rules and clues', sub: 'Levels 4 to 6' },
    Cc: { name: 'Recap', sub: 'Put it all together' },
    IA: { name: 'Assessment', sub: 'The Grand Gate' }
  };
  function card(st, k, next) {
    var open = C.stationOpen(k), done = !!App.S.done[st.id], lv = C.levelsOf(st);
    var prog = lv.length ? '<span class="cc__dots">' + lv.map(function (l) { return '<i class="' + (C.lvDone(l) ? 'on' : '') + '">' + l.n + '</i>'; }).join('') + '</span>' +
        '<span class="cc__stars">' + lv.map(function (l) { return stars(App.S.lv[l.id] || 0, 'stars3--sm'); }).join('') + '</span>'
      : st.assess ? (done ? stars(C.iaStars()) : '<span class="cc__pill">10 missions</span>')
        : '<span class="cc__pill">' + (done ? 'Done' : st.id === 'Ci' ? 'Story and try' : 'Mix and reflect') + '</span>';
    var can = open && !(done && !st.assess && !lv.length);
    return '<button type="button" class="cc' + (open ? '' : ' is-locked') + (done ? ' is-done' : '') + (next === st ? ' is-next' : '') + '" data-st="' + st.id + '" style="--c:' + st.colour + ';--d:' + k * 0.09 + 's"' + (can ? '' : ' disabled') +
      ' aria-label="' + st.id + ', ' + CARDS[st.id].name + (open ? done ? ', complete' : '' : ', locked') + '">' +
      '<b class="cc__code">' + st.id + '</b><span class="cc__art">' + A.place(st.id, done, st.colour) + (open ? '' : A.padlock()) + '</span>' +
      '<span class="cc__name">' + CARDS[st.id].name + '</span><span class="cc__sub">' + CARDS[st.id].sub + '</span>' + prog +
      '<span class="cc__stat">' + (done ? '&#10003; Complete' : !open ? 'Locked' : next === st ? '&#9654; Start here' : 'Open') + '</span></button>';
  }
  C.home = function (host) {
    var next = App.STATIONS.filter(function (s, i) { return !App.S.done[s.id] && C.stationOpen(i); })[0];
    host.innerHTML = '<div class="course"><div class="course__main"><header class="course__head"><div><span class="pill">Your course</span><h2>The Lantern Festival in 5 classes</h2></div><p>Finish each class to open the next &#8594;</p></header>' +
      '<div class="ccrow">' + App.STATIONS.map(function (s, i) { return card(s, i, next); }).join('<span class="ccarrow" aria-hidden="true">&#8594;</span>') + '</div>' + C.shelf() +
      '<button type="button" class="linkbtn" id="btnTeacher">Teacher notes</button></div>' + C.tower() + '</div>';
    $$('[data-st]', host).forEach(function (b) { b.onclick = function () { App.sfx('pop'); App.nav.open(b.dataset.st); }; });
    $('#btnTeacher', host).onclick = C.teacher;
  };

  /* ---------- class page: a path through three levels ---------- */
  var SPOTS = [[150, 330], [430, 170], [720, 310]];
  C.classPage = function (host, st) {
    var lv = C.levelsOf(st), cur = lv.filter(function (l) { return C.lvOpen(st, l) && !C.lvDone(l); })[0];
    var path = 'M' + SPOTS.map(function (p) { return p.join(' '); }).join(' L');
    var done = !!App.S.done[st.id];
    host.innerHTML = '<div class="course"><div class="course__main"><header class="course__head"><div><button type="button" class="btn btn--sm" id="toCourse">&#8249; Course</button> <span class="pill">Class ' + st.id + '</span><h2>' + CARDS[st.id].name + '</h2></div><p>Each level lights one lantern</p></header>' +
      '<div class="lvpath" style="--c:' + st.colour + '"><svg viewBox="0 0 860 500" aria-hidden="true"><path d="' + path + '" fill="none" stroke="#fff" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/><path class="lvpath__dash" d="' + path + '" fill="none" stroke="' + st.colour + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="4 20"/></svg>' +
      lv.map(function (l, k) {
        var open = C.lvOpen(st, l), won = C.lvDone(l);
        return '<button type="button" class="lvnode' + (won ? ' is-done' : '') + (l === cur ? ' is-next' : '') + (open ? '' : ' is-locked') + '" data-lv="' + l.id + '" style="left:' + SPOTS[k][0] + 'px;top:' + SPOTS[k][1] + 'px"' + (open && !won ? '' : ' disabled') + '>' +
          (l === cur ? '<span class="lvnode__owl">' + A.owl() + '</span>' : '') +
          '<span class="lvnode__disc">' + (open ? ICONS[l.id] : A.padlock()) + '</span><span class="lvnode__name">Level ' + l.n + ' &middot; ' + l.name + '</span>' +
          (won ? stars(App.S.lv[l.id]) : '<span class="lvnode__go">' + (open ? '&#9654; Play' : 'Locked') + '</span>') + '</button>';
      }).join('') + '</div>' +
      (done ? '<div class="classdone"><b>Class ' + st.id + ' complete!</b><button type="button" class="btn" id="goNext">Next class &#8250;</button></div>' : '') + '</div>' + C.tower() + '</div>';
    $('#toCourse', host).onclick = function () { App.sfx('pop'); App.nav.home(); };
    var g = $('#goNext', host);
    if (g) g.onclick = function () { App.sfx('pop'); App.nav.open(App.STATIONS[App.STATIONS.indexOf(st) + 1].id); };
    $$('[data-lv]', host).forEach(function (b) {
      b.onclick = function () { App.sfx('pop'); App.nav.level(st, lv.filter(function (l) { return l.id === b.dataset.lv; })[0]); };
    });
  };

  /* ---------- level complete ---------- */
  C.levelComplete = function (st, l, slips) {
    var lv = C.levelsOf(st), next = lv[lv.indexOf(l) + 1], n = App.S.lv[l.id];
    var m = App.el('div', 'modal prize', '<div class="modal__card prize__card" role="dialog" aria-modal="true" aria-label="Level ' + l.n + ' complete">' + C.tower(C.lanterns() - 1) +
      '<div class="prize__main"><span class="pill">Level ' + l.n + ' complete</span><h2>' + ['Brilliant!', 'Super work!', 'Fantastic!'][l.n % 3] + '</h2>' + stars(n, 'stars3--big') +
      '<p class="prize__lamp">One more lantern is glowing!</p><p class="prize__new">New coin</p>' + C.coin(l.id) +
      '<p class="prize__slips">' + (slips ? slips + (slips === 1 ? ' slip' : ' slips') + ' on the way. That is how we learn!' : 'No slips at all!') + '</p>' +
      '<div class="prize__nav"><button type="button" class="btn btn--sm" data-class>Class ' + st.id + '</button><button type="button" class="btn" data-next>' + (next ? 'Next level &#8250;' : 'Finish class &#8250;') + '</button></div></div></div>');
    $('#app').appendChild(m);
    App.sfx('win'); App.confetti(90);
    $('[data-class]', m).onclick = function () { m.remove(); App.nav.classPage(st); };
    $('[data-next]', m).onclick = function () { m.remove(); if (next) App.nav.level(st, next); else App.nav.go(st.id, st.screens.length - 1); };
    $('[data-next]', m).focus();
  };

  /* ---------- the Grand Gate prize, once ---------- */
  C.grandPrize = function (score, max) {
    var m = App.el('div', 'modal prize', '<div class="modal__card prize__card" role="dialog" aria-modal="true" aria-label="The Grand Gate is open">' + C.tower() +
      '<div class="prize__main"><span class="pill">The Grand Gate is open</span><h2>Master Name Detective!</h2>' + stars(C.iaStars(), 'stars3--big') +
      '<div class="prize__owl">' + A.owl() + '</div><p class="prize__lamp">You scored <b>' + score + ' of ' + max + '</b></p>' + C.coin('hero') +
      '<div class="prize__nav"><button type="button" class="btn" data-next>See my report &#8250;</button></div></div></div>');
    $('#app').appendChild(m);
    App.sfx('win'); App.confetti(160);
    setTimeout(function () { App.confetti(90); }, 900);
    $('[data-next]', m).onclick = function () { m.remove(); };
    $('[data-next]', m).focus();
  };

  /* ---------- assessment road: a post per mission, Ollie hops along ---------- */
  C.road = function (st, sc, list, answered, justDone) {
    var at = list.indexOf(sc);
    return '<nav class="road" aria-label="Mission ' + (at + 1) + ' of ' + list.length + '">' + list.map(function (m, i) {
      var done = answered(m);
      return '<button type="button" class="post' + (done ? ' is-done' : '') + (i === at ? ' is-now' : '') + (i === at && justDone ? ' is-fresh' : '') + '" data-go="' + C.index(st, m.id) + '" aria-label="Mission ' + (i + 1) + ', ' + m.mission + (done ? ', answered' : '') + '">' +
        (i === at ? '<span class="post__owl">' + A.owl() + '</span>' : '') + A.lantern(done ? '#ffc53d' : '#cfc8de', done, 30) + '<b>' + (i + 1) + '</b></button>';
    }).join('') + '<span class="road__gate" aria-hidden="true">' + A.padlock() + '</span></nav>';
  };

  /* ---------- extra screens for Ci and Cc ---------- */
  C.types = {
    journey: {
      coach: function () { return 'This is our journey. Press Next.'; },
      draw: function () {
        var rows = [['Ci', 'Meet the code', 'Story, wheel and a try'], ['C1', 'Codes and names', 'Levels 1 to 3'], ['C2', 'Rules and clues', 'Levels 4 to 6'], ['Cc', 'Recap', 'Steps and a mix'], ['IA', 'Grand Gate', '10 missions']];
        App.nav.host().innerHTML = '<div class="lesson"><h2>Your journey</h2><div class="jroad">' + rows.map(function (r, k) {
          return '<div class="jstop" style="--c:' + App.STATIONS[k].colour + ';--d:' + (0.2 + k * 0.5) + 's"><b class="cc__code">' + r[0] + '</b>' + A.place(r[0], true, App.STATIONS[k].colour) + '<strong>' + r[1] + '</strong><span>' + r[2] + '</span></div>';
        }).join('<em aria-hidden="true">&#8594;</em>') + '</div></div>';
      }
    },
    howto: {
      coach: function () { return 'Lanterns, coins and stars! Press Next.'; },
      draw: function () {
        App.nav.host().innerHTML = '<div class="lesson"><h2>How to win</h2><div class="howto">' +
          '<div style="--d:.3s">' + A.lantern('#f6a800', true, 80) + '<p><b>1 lantern</b>for every level</p></div>' +
          '<div style="--d:.9s"><span class="coin is-on"><span class="coin__disc">' + ICONS.L1 + '</span></span><p><b>1 coin</b>for every level</p></div>' +
          '<div style="--d:1.5s">' + stars(3, 'stars3--big') + '<p><b>3 stars</b>when you make few slips</p></div>' +
          '<div style="--d:2.1s">' + A.lantern('#8a3fc4', true, 80) + '<p><b>Grand Gate</b>opens at the end</p></div></div></div>';
      }
    },
    reflect: {
      coach: function () { return (cur().ui.on || []).length ? 'Well done. Press Next.' : 'Tap what you can do now.'; },
      draw: function () {
        var ui = cur().ui, sc = cur().sc;
        ui.on = ui.on || [];
        App.nav.host().innerHTML = '<div class="lesson"><h2>What can you do now?</h2><div class="reflect">' + sc.items.map(function (t, i) {
          var on = ui.on.indexOf(i) >= 0;
          return '<button type="button" class="card refl' + (on ? ' is-sel' : '') + '" data-r="' + i + '" aria-pressed="' + on + '"><i>' + (on ? '&#10003;' : '') + '</i>' + t + '</button>';
        }).join('') + '</div></div>';
        $$('[data-r]', App.nav.host()).forEach(function (b) {
          b.onclick = function () {
            var i = +b.dataset.r, at = ui.on.indexOf(i);
            if (at >= 0) ui.on.splice(at, 1); else ui.on.push(i);
            App.sfx('pop'); App.nav.redraw();
          };
        });
      },
      ready: function () { return (cur().ui.on || []).length > 0; }
    }
  };
  function cur() { return App.nav.cur(); }

  /* ---------- teacher notes: built from the content, so it cannot go stale ---------- */
  C.teacher = function () {
    var rows = '';
    App.STATIONS.forEach(function (st) {
      st.screens.forEach(function (s) {
        if (!s.qid) return;
        var lv = C.levelAt(st, C.index(st, s.id));
        var ans = s.type === 'ido' ? 'Worked example' : s.type === 'dial' ? 'Key ' + s.a : s.type === 'span' ? s.word : s.type === 'build' ? s.answer : s.type === 'order' ? s.answer.join(', ') : s.type === 'filter' ? s.word
          : s.type === 'multi' ? s.a.map(function (i) { return s.opts[i]; }).join(', ') : (s.labels || s.opts)[s.a];
        rows += '<tr><td>' + s.qid.replace('G3-C1-', '') + '</td><td>' + st.id + (lv ? ', Level ' + lv.n : s.mission ? ', ' + s.mission : '') + '</td><td>' + (s.scored || s.mission ? 'Scored' : 'Guided') + '</td><td>' + ans + '</td></tr>';
      });
    });
    var m = App.el('div', 'modal path', '<div class="modal__card teach__card" role="dialog" aria-modal="true" aria-label="Teacher notes"><div class="modal__head"><h2>Teacher notes</h2><button type="button" class="btn btn--sm" data-x>Close</button></div>' +
      '<p>CBSE CT and AI Grade 3 Handbook, Chapter 1. QIDs: A = activity, Q = question, -V = new variant. Answers were worked out for this module; the handbook has no answer key. Assessment answers are listed here, so keep this page from learners.</p>' +
      '<div class="teach__scroll"><table><tr><th>QID</th><th>Where</th><th>Use</th><th>Answer</th></tr>' + rows + '</table></div>' +
      '<div class="path__nav"><button type="button" class="btn btn--sm" data-unlock>' + (App.S.unlockAll ? 'All classes are open' : 'Unlock all classes (teacher)') + '</button></div></div>');
    $('#app').appendChild(m);
    $('[data-x]', m).onclick = function () { m.remove(); };
    $('[data-unlock]', m).onclick = function () { App.S.unlockAll = true; App.save(); m.remove(); App.nav.home(); };
  };
})();
