/* ==========================================================
   sync.js - the teaching screens act out the voice-over.
   Each screen below has extra pictures (add) and a list of cues:
     at('Cat')  the second that word is spoken (js/timings.js)
   With sound muted the same cues run on a silent clock. Once the
   voice stops, everything is shown.
   ========================================================== */
(function () {
  'use strict';
  var App = window.App, A = App.art;
  var END = 999; /* shown when the voice has finished */

  function svg(box, body, cls) { return '<svg class="' + (cls || '') + '" viewBox="' + box + '" aria-hidden="true">' + body + '</svg>'; }
  var CAT = svg('0 0 100 100', '<path d="M22 40L20 8L42 26ZM78 40L80 8L58 26Z" fill="#ffa94d"/><path d="M26 30L25 17L35 26ZM74 30L75 17L65 26Z" fill="#ff9fb8"/><circle cx="50" cy="54" r="36" fill="#ffa94d"/><ellipse cx="50" cy="68" rx="18" ry="13" fill="#fff0d6"/><g fill="#231f20"><circle cx="36" cy="48" r="6"/><circle cx="64" cy="48" r="6"/></g><g fill="#fff"><circle cx="38" cy="46" r="2"/><circle cx="66" cy="46" r="2"/></g><path d="M45 61h10l-5 6Z" fill="#d2557c"/><path d="M50 67q-5 8-11 3M50 67q5 8 11 3M28 62l-24-4M28 70l-23 5M72 62l24-4M72 70l23 5" fill="none" stroke="#7a3f1d" stroke-width="2.5" stroke-linecap="round"/>');
  function lock(open) { return svg('0 0 60 70', '<path d="' + (open ? 'M15 32V20a15 15 0 0 1 30 0v2' : 'M15 32V22a15 15 0 0 1 30 0v10') + '" fill="none" stroke="#7a6f99" stroke-width="8" stroke-linecap="round"/><rect x="7" y="30" width="46" height="36" rx="10" fill="' + (open ? '#4fd18b' : '#f6a800') + '"/><circle cx="30" cy="45" r="6" fill="#3a2a00"/><path d="M30 48v9" stroke="#3a2a00" stroke-width="5" stroke-linecap="round"/>'); }
  var KEY = svg('0 0 100 50', '<circle cx="24" cy="25" r="18" fill="none" stroke="#f6a800" stroke-width="10"/><path d="M42 25h52M76 25v16M90 25v12" stroke="#f6a800" stroke-width="10" stroke-linecap="round" fill="none"/>');
  var LENS = svg('0 0 80 80', '<path d="M50 50l22 22" stroke="#8a5a2e" stroke-width="12" stroke-linecap="round"/><circle cx="33" cy="33" r="26" fill="#cfeaff" stroke="#410099" stroke-width="8"/><path d="M20 26q5-9 14-10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>');
  var GEAR = svg('0 0 60 60', '<circle cx="30" cy="30" r="20" fill="none" stroke="#c8453b" stroke-width="12" stroke-dasharray="9 6.7"/><circle cx="30" cy="30" r="17" fill="#e86a58"/><circle cx="30" cy="30" r="7" fill="#fff5df"/>');
  var ABCBLOCK = svg('0 0 60 60', '<rect x="4" y="22" width="30" height="30" rx="6" fill="#ff86b4"/><rect x="28" y="8" width="28" height="28" rx="6" fill="#74bcff"/><g font-family="Baloo 2" font-weight="700" font-size="22" fill="#fff" text-anchor="middle"><text x="19" y="45">A</text><text x="42" y="30">B</text></g>');

  function hopRow(letters) {
    return '<div class="sy-hops">' + letters.split('').map(function (c, i) { return '<span class="sy-hop"><b>' + c + '</b><i>' + (i ? i : 'start') + '</i></span>'; }).join('<em>&#8594;</em>') + '</div>';
  }
  function swap(a, b) { return '<span class="sy-sign"><span class="sy-a">' + a + '</span><span class="sy-b">' + b + '</span></span>'; }
  function lamps() { var c = ['#ff5c9a', '#ffc53d', '#4fb0ff', '#4fd18b', '#b98cff', '#ff8a3d']; return '<div class="sy-lamps">' + c.map(function (x) { return '<span class="sy-lamp">' + A.lantern('#c9c3d6', false, 46) + '<span class="sy-light">' + A.lantern(x, true, 46) + '</span></span>'; }).join('') + '</div>'; }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstChild; }
  function put(parent, html, first) { if (parent) parent.insertBefore(el(html), first ? parent.firstChild : null); }
  function plus(host, n) { host.querySelectorAll('.pair__row:last-of-type .tile').forEach(function (t) { t.insertAdjacentHTML('beforeend', '<b class="sy-plus">+' + n + '</b>'); }); }
  var tile = function (row, n) { return '.split__main .pair>.pair__row:' + (row === 1 ? 'first-of-type' : 'last-of-type') + ' .tile:nth-child(' + n + ')'; };

  /* cue: [from, selector, effect]  |  highlight: [from, selector, 'now', to] */
  var SCREENS = {
    ci1: {
      add: function (h) {
        put(h, '<div class="sy-extra"><span class="sy-island">Alphabet Island</span>' + swap('CAT', 'TAC') + swap('SUN', 'NUS') + swap('MAP', 'PMA') + '</div>');
        put(h, '<div class="sy-wind">' + svg('0 0 600 160', '<path d="M0 40q90-34 190 0t190 0q60-8 54-36t-40-14M40 90q90-34 190 0t250 0M0 135q90-34 190 0t160 0q50-6 44-28t-30-10" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>') + '</div>');
      },
      cues: function (at) {
        return [[at('Alphabet'), '.sy-island', 'drop'], [at('Island'), '.sy-sign', 'pop'], [at('Lantern'), '.task-bar__text', 'now', at('But')], [at('whoosh'), '.sy-wind', 'blow'], 
          [at('mixed'), '.sy-a', 'hide'], [at('mixed'), '.sy-b', 'pop'], [at('mixed'), '.sy-sign', 'shake']];
      }
    },
    ci2: {
      add: function (h) {
        put(h, '<div class="sy-extra"><span class="sy-lens">' + LENS + '</span>' + swap('TAC', 'CAT') + lamps() + '</div>');
      },
      cues: function (at) {
        var l = at('light');
        return [[at('Ollie'), '.story__owl', 'now', at('You')], [at('Detective'), '.sy-lens', 'pop'],
          [at('Fix'), '.sy-sign', 'pop'], [at('names'), '.sy-a', 'hide'], [at('names'), '.sy-b', 'pop'], [at('names'), '.sy-sign', 'shake'],
          [l, '.sy-lamps', 'fade'],
          [l, '.sy-lamp:nth-child(1) .sy-light', 'glow'], [at('all'), '.sy-lamp:nth-child(2) .sy-light', 'glow'], [at('six'), '.sy-lamp:nth-child(3) .sy-light', 'glow'],
          [at('lanterns'), '.sy-lamp:nth-child(4) .sy-light', 'glow'], [at('lanterns') + .3, '.sy-lamp:nth-child(5) .sy-light', 'glow'], [at('lanterns') + .6, '.sy-lamp:nth-child(6) .sy-light', 'glow'],
          [at('show'), '.story__owl', 'now', END]];
      }
    },
    ci4: {
      add: function (h) {
        var pair = h.querySelector('.split__main .pair');
        put(pair, '<span class="sy-side sy-side--l">' + CAT + '<b>cat</b></span>');
        put(pair, '<span class="sy-side sy-side--r"><span class="sy-shut">' + lock(false) + '</span><span class="sy-open">' + lock(true) + '</span></span>');
        plus(h, 1);
        opening(h, MACHINE);
      },
      cues: function (at) {
        var cat = at('Cat');
        var c = [[cat, '.sy-hero', 'hide'], [at('letters'), '.sy-belt--in', 'now', at('using')], [at('rule'), '.sy-mill', 'now', at('Look')], [cat, '.sy-side--l', 'pop'],
          [at('becomes'), '.pair__key', 'drop'], [at('Each'), '.note', 'fade'], [at('encode'), '.words span:nth-child(1)', 'pop'],
          [at('encode'), '.sy-shut', 'pop'], [at('Getting'), '.sy-shut', 'hide'], [at('decode'), '.words span:nth-child(2)', 'pop'], [at('decode'), '.sy-open', 'pop'],
          [END, '.words span:nth-child(3)', 'pop']];
        ['D', 'B', 'U'].forEach(function (w, i) {
          c.push([cat + i * .12, tile(1, i + 1), 'pop'], [at(w), tile(2, i + 1), 'drop'], [at(w), tile(1, i + 1), 'now', at(w) + .35]);
        });
        ['Each', 'letter', 'moved'].forEach(function (w, i) { c.push([at(w), tile(2, i + 1) + ' .sy-plus', 'pop']); });
        return c;
      }
    },
    ci5: {
      add: function (h) {
        put(h.querySelector('.split__main'), '<div class="sy-ring">' + A.wheel(0) + '<span class="sy-orbit"><i></i></span></div>', true);
      },
      cues: function (at) {
        var z = at('Z'), a = at('A');
        return [[at('alphabet'), '.sy-ring', 'pop'], [at('circle'), '.sy-ring .wheel', 'turn'],
          [at('After'), '.pair__row .tile:nth-child(-n+3)', 'pop'], [z, '.pair__row .tile:nth-child(3)', 'now', a],
          [at('comes'), '.pair__dots', 'pop'], [at('comes'), '.sy-orbit', 'orbit'],
          [a, '.pair__row .tile:nth-child(n+5)', 'pop'], [a, '.pair__row .tile:nth-child(5)', 'now', END],
          [at('again'), '.pair__key', 'drop'], [at('again'), '.note', 'fade']];
      }
    },
    c1a: {
      add: function (h) {
        var pair = h.querySelector('.split__main .pair');
        put(pair, '<span class="sy-side sy-side--l sy-bigkey">' + KEY + '<b>key</b></span>');
        put(pair, '<span class="sy-side sy-side--r sy-count"><b>1</b><b>2</b><small>steps</small></span>');
        plus(h, 2);
      },
      cues: function (at) {
        var c = [[at('key'), '.sy-bigkey', 'pop'], [at('key'), '.pair__key', 'drop'],
          [at('how'), '.sy-count', 'fade'], [at('how'), '.sy-count b:nth-child(1)', 'pop'], [at('many'), '.sy-count b:nth-child(2)', 'pop'],
          [at('move'), '.note', 'fade']];
        [['Welcome', 'how'], ['Word', 'many'], ['Woods', 'steps']].forEach(function (w, i) {
          c.push([at(w[0]), tile(1, i + 1), 'pop'], [at(w[1]), tile(2, i + 1), 'drop'], [at(w[1]), tile(2, i + 1) + ' .sy-plus', 'pop'], [at(w[1]), tile(1, i + 1), 'now', at(w[1]) + .35]);
        });
        return c;
      }
    },
    c2a: {
      add: function (h) {
        var main = h.querySelector('.split__main');
        put(main, '<div class="sy-rules">' + [['A', 'C'], ['B', 'D'], ['C', 'E']].map(function (p) { return '<span class="sy-rule"><b>' + p[0] + '</b>' + GEAR + '<b>' + p[1] + '</b><i>+2</i></span>'; }).join('') + '</div>', true);
        main.insertBefore(el(hopRow('DEF')), main.querySelector('.note'));
        opening(h, '<div class="sy-mill sy-mill--big">' + GEAR + GEAR + GEAR + '</div><p>Rule Workshop</p>');
      },
      cues: function (at) {
        var find = at('find');
        return [[at('rule'), '.sy-hero', 'hide'], [at('rule'), '.sy-rules', 'fade'], [at('rule'), '.sy-rule:nth-child(1)', 'pop'], [at('same'), '.sy-rule:nth-child(2)', 'pop'], [at('every'), '.sy-rule:nth-child(3)', 'pop'],
          [find, '.split__main .pair>.pair__row:first-of-type', 'pop'], [at('missing'), '.split__main .pair>.pair__row:last-of-type', 'drop'],
          [at('count'), '.sy-hops', 'fade'], [at('count'), '.sy-hop:nth-of-type(1)', 'pop'], [at('steps'), '.sy-hop:nth-of-type(2)', 'pop'], [at('letter'), '.sy-hop:nth-of-type(3)', 'pop'],
          [at('other'), '.pair__key', 'drop'], [END, '.note', 'fade']];
      }
    },
    cca: {
      add: function (h) {
        put(h.querySelector('.split__main'), '<div class="sy-kit">' + [[lock(false), 'codes'], [ABCBLOCK, 'words'], [GEAR, 'rules'], [LENS, 'clues']].map(function (k) { return '<span>' + k[0] + '<b>' + k[1] + '</b></span>'; }).join('') + '</div>', true);
        opening(h, '<div class="sy-party">' + A.chip('Cc') + A.owl() + A.chip('Cc') + '</div><p>Welcome to Festival Square</p>');
      },
      cues: function (at) {
        var card = function (n) { return '.wcards>:nth-child(' + n + ')'; };
        return [[at('codes'), '.sy-hero', 'hide'], [at('codes'), '.sy-kit span:nth-child(1)', 'pop'], [at('words'), '.sy-kit span:nth-child(2)', 'pop'], [at('rules'), '.sy-kit span:nth-child(3)', 'pop'], [at('clues'), '.sy-kit span:nth-child(4)', 'pop'],
          [at('follow'), card(1), 'drop'], [at('steps'), card(2), 'fade'], [at('steps'), card(3), 'drop'], [at('in'), card(4), 'fade'], [at('in') + .3, card(5), 'drop'],
          [at('order') + .3, card(6), 'fade'], [at('order') + .5, card(7), 'drop'], [END, '.note', 'fade']];
      }
    }
  };

  /* opening pictures: on screen while the voice introduces the idea, then they make way */
  var MACHINE = '<div class="sy-machine"><span class="sy-belt sy-belt--in"><b>A</b></span><em>&#8594;</em><span class="sy-mill">' + GEAR + GEAR + '</span><em>&#8594;</em><span class="sy-belt sy-belt--out"><b>B</b></span></div><p>The secret code machine</p>';
  function opening(h, html) { put(h.querySelector('.split__main'), '<div class="sy-hero">' + html + '</div>'); }

  var run = null, frame = 0;

  function cuesFor(id) {
    var words = (App.TIMINGS && App.TIMINGS[id]) || [];
    function at(w) {
      for (var i = 0; i < words.length; i++) if (words[i][0] === w) return words[i][1];
      return END; /* unknown word: show it when the voice ends */
    }
    return SCREENS[id].cues(at);
  }

  function now() {
    var v = App.voice, mine = v.src.indexOf('/' + run.id + '.mp3') >= 0, waited = (performance.now() - run.start) / 1000;
    if (App.S.muted) return waited > run.length ? END : waited;
    if (!mine || v.ended || v.error) return END;
    if (v.paused && (v.currentTime > 0 || waited > 1.2)) return END; /* stopped, or waiting for a tap */
    return v.currentTime;
  }

  function apply(t) {
    var ws = document.getElementById('workspace');
    run.cues.forEach(function (c) {
      var fx = c[2];
      ws.querySelectorAll(c[1]).forEach(function (n) {
        if (fx === 'now') n.classList.toggle('sy-now', t >= c[0] && t < c[3] && t < END);
        else if (fx === 'hide') n.classList.toggle('sy-gone', t >= c[0]);
        else if (fx === 'shake') n.classList.toggle('sy-shake', t >= c[0] && t < END);
        else if (t >= c[0]) { n.classList.remove('sy-wait'); n.classList.add('sy-' + fx); }
        else { n.classList.add('sy-wait'); n.classList.remove('sy-' + fx); }
      });
    });
  }

  function tick() {
    if (!run) return;
    var t = now();
    apply(t);
    if (t < END) frame = requestAnimationFrame(tick);
  }

  App.Sync = {
    /* after a screen is drawn: add its extra pictures */
    decorate: function (id, host) {
      var s = SCREENS[id];
      if (!s) return;
      s.add(host);
      if (run && run.id === id) apply(now());
    },
    /* when the voice starts (or starts again) */
    start: function (id) {
      cancelAnimationFrame(frame);
      if (!SCREENS[id]) return;
      var words = (App.TIMINGS && App.TIMINGS[id]) || [];
      run = { id: id, cues: cuesFor(id), start: performance.now(), length: words.length ? words[words.length - 1][1] + 1.2 : 0 };
      tick();
    },
    stop: function () {
      cancelAnimationFrame(frame); run = null;
      document.querySelectorAll('#workspace .sy-now').forEach(function (n) { n.classList.remove('sy-now'); });
    }
  };
})();
