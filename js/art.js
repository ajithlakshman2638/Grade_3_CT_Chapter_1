/* ==========================================================
   art.js - every picture is drawn by code (SVG / HTML).
   ========================================================== */
(function () {
  'use strict';
  var App = window.App;
  var A = App.art = {};
  var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  App.ABC = ABC;
  App.shiftLetter = function (ch, k) {
    var i = ABC.indexOf(ch);
    return i < 0 ? ch : ABC[((i + k) % 26 + 26) % 26];
  };
  App.shiftWord = function (w, k) { return w.split('').map(function (c) { return App.shiftLetter(c, k); }).join(''); };

  function tiles(word, cls) {
    return word.split('').map(function (c) { return '<span class="tile ' + (cls || '') + '">' + c + '</span>'; }).join('');
  }
  A.tiles = tiles;

  /* ---------- guide and scenery ---------- */
  A.owl = function () {
    return '<svg class="owl" viewBox="0 0 120 130" aria-hidden="true">' +
      '<ellipse cx="60" cy="78" rx="44" ry="48" fill="#8a5a3b"/>' +
      '<path d="M22 44 L26 12 L50 34 Z M98 44 L94 12 L70 34 Z" fill="#8a5a3b"/>' +
      '<ellipse cx="60" cy="92" rx="28" ry="30" fill="#f4dcb4"/>' +
      '<path d="M46 84q6 6 12 0q6 6 12 0M50 100q5 5 10 0q5 5 10 0" fill="none" stroke="#c99a66" stroke-width="3" stroke-linecap="round"/>' +
      '<g class="owl__eyes"><circle cx="42" cy="54" r="19" fill="#fff"/><circle cx="78" cy="54" r="19" fill="#fff"/><circle cx="45" cy="55" r="9" fill="#231f20"/><circle cx="75" cy="55" r="9" fill="#231f20"/><circle cx="48" cy="52" r="3" fill="#fff"/><circle cx="78" cy="52" r="3" fill="#fff"/></g>' +
      '<path d="M52 66 L68 66 L60 80 Z" fill="#f6a800"/>' +
      '<path class="owl__wingL" d="M16 70q-10 24 8 40q4-22 2-36Z" fill="#6f4429"/><path class="owl__wingR" d="M104 70q10 24-8 40q-4-22-2-36Z" fill="#6f4429"/>' +
      '<rect x="34" y="14" width="52" height="12" rx="4" fill="#410099"/><rect x="44" y="2" width="32" height="16" rx="5" fill="#410099"/><rect x="44" y="12" width="32" height="5" fill="#f6a800"/>' +
      '<path d="M44 124h12M64 124h12" stroke="#f6a800" stroke-width="6" stroke-linecap="round"/></svg>';
  };

  A.lantern = function (colour, lit, size) {
    return '<svg class="lantern' + (lit ? ' is-lit' : '') + '" viewBox="0 0 60 80" width="' + (size || 60) + '" aria-hidden="true">' +
      (lit ? '<ellipse cx="30" cy="44" rx="29" ry="33" fill="' + colour + '" opacity=".28"/>' : '') +
      '<path d="M30 2v10" stroke="#5b4636" stroke-width="4"/><rect x="18" y="10" width="24" height="8" rx="3" fill="#5b4636"/>' +
      '<ellipse cx="30" cy="42" rx="22" ry="26" fill="' + (lit ? colour : '#c9c3d6') + '"/>' +
      '<path d="M30 16c-12 12-12 40 0 52M30 16c12 12 12 40 0 52" fill="none" stroke="#fff" stroke-width="2.5" opacity=".65"/>' +
      (lit ? '<ellipse cx="30" cy="42" rx="7" ry="11" fill="#fff6c9"/>' : '') +
      '<rect x="18" y="66" width="24" height="7" rx="3" fill="#5b4636"/></svg>';
  };

  /* ---------- little line icons for buttons (no emoji) ---------- */
  function ico(p) { return '<svg class="bi" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; }
  A.ico = {
    hint: ico('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3Z"/>'),
    check: ico('<path d="M4 12.5l5 5L20 6.5"/>'),
    undo: ico('<path d="M9 7L4 12l5 5M4 12h10a6 6 0 0 1 6 6"/>')
  };

  /* ---------- vehicles for odd-one-out ---------- */
  var VEH = {
    bike: '<g fill="none" stroke="#3a2a5c" stroke-width="7"><circle cx="28" cy="66" r="18"/><circle cx="112" cy="66" r="18"/></g><path d="M28 66l24-24h36l24 24M52 42l20 24h-30M88 42l8-20h12" fill="none" stroke="#ee2d73" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><rect x="50" y="32" width="34" height="11" rx="5" fill="#3a2a5c"/>',
    plane: '<path d="M10 52l18-4l14 8h28L48 18h14l40 38h22q14 2 14 9t-14 9H36L20 60Z" fill="#3d9bff"/><path d="M58 70l-18 20h14l34-20Z" fill="#1f6fd0"/><g fill="#fff"><circle cx="66" cy="64" r="4"/><circle cx="82" cy="64" r="4"/><circle cx="98" cy="64" r="4"/><circle cx="114" cy="64" r="4"/></g>',
    scooter: '<path d="M22 60q4-24 36-20l8 22h28l10-42h-12" fill="none" stroke="#1f9d8b" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><rect x="28" y="32" width="36" height="10" rx="5" fill="#3a2a5c"/><g fill="#fff" stroke="#3a2a5c" stroke-width="7"><circle cx="34" cy="68" r="14"/><circle cx="108" cy="68" r="14"/></g>',
    car: '<path d="M10 66V52q2-9 16-10l18-20h44l22 20q22 2 24 14v10Z" fill="#f6a800"/><path d="M50 28h16v15H36ZM72 28h14l16 15H72Z" fill="#d8efff"/><g fill="#3a2a5c"><circle cx="38" cy="68" r="14"/><circle cx="104" cy="68" r="14"/></g><g fill="#fff"><circle cx="38" cy="68" r="5"/><circle cx="104" cy="68" r="5"/></g>',
    bus: '<rect x="8" y="16" width="124" height="54" rx="12" fill="#e0453a"/><g fill="#d8efff"><rect x="18" y="26" width="24" height="20"/><rect x="48" y="26" width="24" height="20"/><rect x="78" y="26" width="24" height="20"/><rect x="108" y="26" width="16" height="32"/></g><g fill="#3a2a5c"><circle cx="36" cy="72" r="12"/><circle cx="102" cy="72" r="12"/></g>',
    train: '<path d="M14 18h84q34 6 34 38v14H14Z" fill="#7a3be0"/><g fill="#d8efff"><rect x="24" y="28" width="20" height="18"/><rect x="52" y="28" width="20" height="18"/><rect x="80" y="28" width="20" height="18"/></g><g fill="#3a2a5c"><circle cx="34" cy="74" r="9"/><circle cx="60" cy="74" r="9"/><circle cx="98" cy="74" r="9"/></g><path d="M4 86h132" stroke="#5b4636" stroke-width="5"/>',
    boat: '<path d="M14 56h112l-20 22H36Z" fill="#c9723d"/><path d="M66 8v46H28Z" fill="#ee2d73"/><path d="M74 18l34 36H74Z" fill="#f6a800"/><path d="M4 84q11-9 22 0t22 0t22 0t22 0t22 0t22 0" fill="none" stroke="#3d9bff" stroke-width="5"/>'
  };
  A.vehicle = function (id) { return '<svg class="veh" viewBox="0 0 140 92" aria-hidden="true">' + VEH[id] + '</svg>'; };

  /* ---------- puzzle pieces (outer shape + inner mark) ---------- */
  A.piece = function (id) {
    var p = {
      fsq: ['sq', 1, ''], ftrid: ['tri', 1, 'dot'], opentrid: ['pent', 0, 'tri'], pent: ['pent', 0, 'dia'], fpent: ['pent', 1, ''], otri: ['circ', 0, 'tri'],
      fdia: ['dia', 1, 'dot'], ocirc: ['circ', 0, 'dot'], fsqd: ['sq', 1, 'dot']
    }[id];
    var fill = p[1] ? '#3a2a5c' : '#fff', ink = p[1] ? '#fff' : '#3a2a5c';
    var outer = { sq: '<rect x="8" y="8" width="44" height="44"/>', tri: '<path d="M30 4L57 54H3Z"/>', pent: '<path d="M30 3L57 23L47 55H13L3 23Z"/>', circ: '<circle cx="30" cy="30" r="26"/>', dia: '<path d="M30 3L57 30L30 57L3 30Z"/>' }[p[0]];
    var cy = p[0] === 'tri' ? 38 : 31;
    var inner = { '': '', dot: '<circle cx="30" cy="' + cy + '" r="7"/>', tri: '<path d="M30 ' + (cy - 12) + 'l12 20H18Z"/>', dia: '<path d="M30 ' + (cy - 10) + 'l9 10l-9 10l-9-10Z"/>' }[p[2]];
    return '<svg class="piece" viewBox="0 0 60 60" aria-hidden="true"><g fill="' + fill + '" stroke="#3a2a5c" stroke-width="3" stroke-linejoin="round">' + outer + '</g><g fill="' + ink + '">' + inner + '</g></svg>';
  };

  A.shape = function (kind, letter) {
    var o = { circle: '<circle cx="40" cy="40" r="35"/>', square: '<rect x="6" y="6" width="68" height="68" rx="4"/>',
      squircle: '<path d="M6 6h50q18 0 18 18v50H24Q6 74 6 56Z"/>', triangle: '<path d="M40 3L78 74H2Z"/>',
      octagon: '<path d="M23 5h34l18 18v34L57 75H23L5 57V23Z"/>', drop: '<path d="M40 5h35v35a35 35 0 1 1-35-35Z"/>' }[kind];
    return '<svg class="shp shp--' + kind + '" viewBox="0 0 80 80" aria-hidden="true"><g fill="#fff" stroke="#410099" stroke-width="5">' + o + '</g><text x="40" y="' + (kind === 'triangle' ? 62 : 52) + '" text-anchor="middle">' + letter + '</text></svg>';
  };

  A.block = function (spec) {
    var p = spec.split('|'), top = p[3] === 'top';
    var dia = '<path d="M' + 75 + ' ' + (top ? 2 : 54) + 'l68 24l-68 24l-68-24Z" fill="#fff1cf" stroke="#3a2a5c" stroke-width="3"/><text x="75" y="' + (top ? 33 : 85) + '" text-anchor="middle" font-size="' + (p[2].length > 6 ? 14 : 20) + '">' + p[2] + '</text>';
    var y = top ? 50 : 8;
    return '<svg class="blk" viewBox="0 0 150 106" aria-hidden="true"><rect x="7" y="' + y + '" width="68" height="44" fill="#fff" stroke="#3a2a5c" stroke-width="3"/><rect x="75" y="' + y + '" width="68" height="44" fill="#fff" stroke="#3a2a5c" stroke-width="3"/><text x="41" y="' + (y + 29) + '" text-anchor="middle" font-size="19">' + p[0] + '</text><text x="109" y="' + (y + 29) + '" text-anchor="middle" font-size="' + (p[1].length > 4 ? 14 : 18) + '">' + p[1] + '</text>' + dia + '</svg>';
  };

  function row(label, k, cls) {
    return '<tr class="' + (cls || '') + '"><th>' + label + '</th>' + ABC.split('').map(function (c) { return '<td>' + App.shiftLetter(c, k) + '</td>'; }).join('') + '</tr>';
  }
  A.ruler = function (k) {
    return '<table class="abc">' + row('Plain', 0) + (k == null ? '' : row('Code', k, 'is-new')) + '</table>';
  };

  A.wheel = function (k, n) {
    n = n || 26;
    var step = 360 / n, letters = ABC.slice(0, n);
    function ring(r, size) {
      return letters.split('').map(function (c, i) {
        var a = (i * step - 90) * Math.PI / 180;
        return '<text x="' + (200 + r * Math.cos(a)).toFixed(1) + '" y="' + (200 + r * Math.sin(a) + size * .36).toFixed(1) + '" font-size="' + size + '" text-anchor="middle">' + c + '</text>';
      }).join('');
    }
    var big = n < 10 ? 38 : 22;
    return '<svg class="wheel" viewBox="0 0 400 400" role="img" aria-label="Code wheel, key ' + k + '">' +
      '<circle cx="200" cy="200" r="196" fill="#410099"/><circle cx="200" cy="200" r="150" fill="#fff1cf"/>' +
      '<g fill="#fff">' + ring(173, big) + '</g>' +
      '<g class="wheel__in" style="transform:rotate(' + (-k * step) + 'deg)" fill="#231f20">' + ring(125, big) + '<circle cx="200" cy="200" r="100" fill="none" stroke="#f6a800" stroke-width="4" stroke-dasharray="6 8"/></g>' +
      '<circle cx="200" cy="200" r="62" fill="#fff"/><text x="200" y="192" text-anchor="middle" font-size="22" fill="#410099">KEY</text><text x="200" y="232" text-anchor="middle" font-size="40" fill="#d2107c">' + k + '</text>' +
      '<path d="M200 63l-10-18h20Z" fill="#ee2d73"/></svg>';
  };

  /* ---------- visuals used by screens ---------- */
  A.visual = function (v) {
    if (!v) return '';
    var h = '', i;
    switch (v.kind) {
      case 'codepair':
        var long = v.plain.length > 4 ? ' tile--sm' : '';
        return '<div class="pair"><div class="pair__row">' + tiles(v.plain, 'tile--plain' + long) + '</div><div class="pair__key">' +
          (v.key === '?' ? 'key ?' : v.key < 0 ? 'back ' + (-v.key) : 'key ' + v.key) + ' &#8595;</div><div class="pair__row">' + tiles(v.coded, 'tile--code' + long) + '</div></div>';
      case 'wrap':
        return '<div class="pair"><div class="pair__row">' + tiles('XYZ', 'tile--plain') + '<span class="pair__dots">&#8635;</span>' + tiles('ABC', 'tile--plain') + '</div><div class="pair__key">Z + 1 step = A</div></div>';
      case 'table':
        h = '<table class="abc abc--big">' + row('Original', 0);
        [1, 2, 20].forEach(function (k, j) {
          h += j < v.rows ? row('Shift ' + k, k, j === v.rows - 1 ? 'is-new' : '') : '<tr><th>Shift ' + k + '</th>' + new Array(27).join('<td>&middot;</td>') + '</tr>';
        });
        return h + '</table>';
      case 'count':
        var a = ABC.indexOf(v.from), steps = (ABC.indexOf(v.to) - a + 26) % 26;
        for (i = 0; i <= steps; i++) h += '<span class="hop" style="animation-delay:' + i * .08 + 's"><b>' + ABC[(a + i) % 26] + '</b><i>' + (i || 'start') + '</i></span>';
        return '<div class="hops">' + h + '</div>';
      case 'ring':
        return '<div class="ringbox">' + A.wheel(v.k, v.n) + '</div>';
      case 'strip':
        var mark = {};
        v.hi.forEach(function (w) { var at = v.s.indexOf(w); for (var j = 0; j < w.length; j++) mark[at + j] = 1; });
        return '<div class="strip">' + v.s.split('').map(function (c, j) { return '<span class="' + (mark[j] ? 'on' : '') + '">' + c + '</span>'; }).join('') + '</div>';
      case 'cards':
        return '<div class="wcards">' + v.items.map(function (w, j) {
          var t = v.mark ? '<b>' + w[0] + '</b>' + w.slice(1) : w;
          return (v.arrows && j ? '<span class="arrow">&#8594;</span>' : '') + '<span class="wcard' + (v.win === j ? ' is-win' : '') + '">' + t + '</span>';
        }).join('') + '</div>';
      case 'vowels':
        return '<div class="vw">' + v.words.map(function (w) {
          var n = 0;
          var t = w.split('').map(function (c) { var isV = 'AEIOU'.indexOf(c) >= 0; if (isV) n++; return '<span class="tile' + (isV ? ' tile--vowel' : '') + '">' + c + '</span>'; }).join('');
          return '<div class="vw__row">' + t + '<em>' + n + ' vowel' + (n === 1 ? '' : 's') + ', ' + (w.length - n) + ' consonant' + (w.length - n === 1 ? '' : 's') + '</em></div>';
        }).join('') + '</div>';
      case 'balls':
        return '<div class="ballrow">' + v.items.map(function (b) {
          return '<div class="ballbox"><div><span class="ball' + (b[1] ? ' ball--dark' : '') + '">' + b[0] + '</span><span class="ball' + (b[3] ? ' ball--dark' : '') + '">' + b[2] + '</span></div><div class="tag' + (b[4] === '?' ? ' tag--q' : '') + '">' + b[4] + '</div></div>';
        }).join('') + '</div>';
      case 'machine':
        return '<div class="machine"><span class="machine__in">' + v.in + '</span><span class="machine__box"><i></i><i></i></span><span class="machine__out">' + v.out + '</span></div>';
      case 'tray':
        return '<div class="traybox"><div class="tray">' + v.items.map(function (id) { return '<span class="' + (v.hi === id ? 'on' : '') + '">' + A.piece(id) + '</span>'; }).join('') + '</div><span class="arrow">&#8594;</span><div class="tray__out">' + (v.out === '?' ? '?' : A.piece(v.out)) + '</div></div>';
      case 'jumble':
        return '<div class="jumble">' + v.letters.map(function (c, j) { return '<span style="transform:rotate(' + ((j * 47 % 31) - 15) + 'deg) translateY(' + ((j % 3) * 8 - 8) + 'px)">' + c + '</span>'; }).join('') + '</div>';
      case 'series':
        return '<div class="series">' + v.items.map(function (b) { return b ? A.block(b.join('|')) : '<span class="series__q">?</span>'; }).join('') + '</div>';
      case 'shapes':
        return '<div class="shapes">' + v.tiles.map(function (t) { return '<span>' + A.shape(t[1], t[0]) + '</span>'; }).join('') + '</div>';
    }
    return '';
  };
})();
