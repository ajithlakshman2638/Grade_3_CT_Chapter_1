/* ==========================================================
   map.js - the island map: sky, sea, hills, road and the five
   places. All drawn in SVG; movement is in game.css.
   ========================================================== */
(function () {
  'use strict';
  var App = window.App, A = App.art;

  /* where each place stands on the 1280 x 656 map (ground point) */
  App.MAP_AT = { Ci: [140, 455], C1: [390, 318], C2: [640, 462], Cc: [890, 318], IA: [1140, 455] };

  function times(n, fn) { var s = '', i; for (i = 0; i < n; i++) s += fn(i); return s; }
  function grad(id, a, b) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; }
  function glow(id, colour) { return '<radialGradient id="' + id + '"><stop offset="0" stop-color="' + colour + '" stop-opacity=".9"/><stop offset="1" stop-color="' + colour + '" stop-opacity="0"/></radialGradient>'; }

  /* ---------- background: a bright, uncluttered day, so the five places stand out ---------- */
  A.island = function (done) {
    var ids = App.STATIONS.map(function (s) { return s.id; });
    var s = '<svg class="island" viewBox="0 0 1280 656" aria-hidden="true"><defs>' +
      grad('mSky', '#6fc6ff', '#e9f8ff') + grad('mFar', '#bfe9c9', '#a5dcb4') + grad('mMid', '#a6e07e', '#8fd06a') +
      grad('mNear', '#86cd5f', '#5fae4c') + glow('mWarm', '#ffd76a') + '</defs>';
    s += '<rect width="1280" height="656" fill="url(#mSky)"/>';
    /* smiling sun */
    s += '<g transform="translate(1196 86) scale(.72)"><g class="rays">' + times(12, function (i) { return '<path transform="rotate(' + i * 30 + ')" d="M-7 -60L0 -90L7 -60Z" fill="#ffd23f"/>'; }) + '</g><circle r="52" fill="#ffe066"/><g fill="#8a5200"><circle cx="-16" cy="-8" r="6"/><circle cx="16" cy="-8" r="6"/></g><path d="M-18 12q18 18 36 0" fill="none" stroke="#8a5200" stroke-width="6" stroke-linecap="round"/></g>';
    /* a rainbow that draws itself in */
    s += ['#ff7a8a', '#ffb347', '#ffe066', '#7ed99a', '#6fb8ff'].map(function (c, i) { var r = 250 - i * 13; return '<path class="rainbow" d="M' + (640 - r) + ' 300a' + r + ' ' + r + ' 0 0 1 ' + 2 * r + ' 0" fill="none" stroke="' + c + '" stroke-width="13" opacity=".55" pathLength="100"/>'; }).join('');
    /* soft white clouds */
    s += [[500, 62, 1], [860, 96, .8], [120, 160, .7], [1150, 215, .6]].map(function (c, i) { return '<g transform="translate(' + c[0] + ' ' + c[1] + ') scale(' + c[2] + ')"><g class="cloud" style="animation-delay:-' + i * 7 + 's" fill="#fff"><ellipse rx="66" ry="22"/><ellipse cx="34" cy="-14" rx="40" ry="26"/><ellipse cx="-28" cy="-8" rx="30" ry="18"/></g></g>'; }).join('');
    /* balloons and butterflies */
    s += [[262, 190, '#ff5c9a'], [1015, 170, '#8a5cff']].map(function (b, i) { return '<g transform="translate(' + b[0] + ' ' + b[1] + ')"><g class="bobber" style="animation-delay:-' + i * 1.3 + 's"><path d="M-30 -10a30 34 0 0 1 60 0q-4 22-20 34h-20q-16-12-20-34Z" fill="' + b[2] + '"/><path d="M0 -44q-20 30-8 68h16q12-38-8-68Z" fill="#fff" opacity=".55"/><path d="M-9 24l3 14M9 24l-3 14" stroke="#7b4f2e" stroke-width="2"/><rect x="-9" y="37" width="18" height="13" rx="3" fill="#b9854f"/></g></g>'; }).join('');
    /* rolling hills */
    s += '<path d="M0 330Q170 215 370 305T760 285T1130 270T1280 290V656H0Z" fill="url(#mFar)"/>';
    s += '<path d="M0 392Q230 312 470 382T900 374T1280 360V656H0Z" fill="url(#mMid)"/>';
    s += '<path d="M0 512Q260 462 560 508T1280 494V656H0Z" fill="url(#mNear)"/>';
    /* the road: wide and pale, with a moving light on every part already won */
    var pts = ids.map(function (id) { return App.MAP_AT[id]; });
    pts.slice(1).forEach(function (p, i) {
      var q = pts[i], mx = (q[0] + p[0]) / 2, lit = done[ids[i]];
      var d = 'M' + q[0] + ' ' + (q[1] + 6) + 'C' + mx + ' ' + (q[1] + 6) + ' ' + mx + ' ' + (p[1] + 6) + ' ' + p[0] + ' ' + (p[1] + 6);
      s += '<path d="' + d + '" fill="none" stroke="#d9a95f" stroke-width="30" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#fff1cf" stroke-width="21" stroke-linecap="round"/>' +
        '<path class="' + (lit ? 'road--lit' : 'road--dim') + '" d="' + d + '" fill="none"/>';
      if (lit) s += '<g><circle r="17" fill="url(#mWarm)"/><circle r="7" fill="#ffb300" stroke="#fff" stroke-width="3"/><animateMotion dur="2.8s" begin="' + (i * 0.35) + 's" repeatCount="indefinite" path="' + d + '"/></g>';
    });
    /* a few flowers along the bottom */
    s += [[70, 545], [262, 560], [515, 552], [765, 566], [1012, 548], [1222, 558]].map(function (f, i) {
      var c = ['#ff6fa5', '#ffd23f', '#9b7bff'][i % 3];
      return '<g transform="translate(' + f[0] + ' ' + f[1] + ')"><g class="grass" style="animation-delay:-' + i * 0.4 + 's"><path d="M0 14V-4" stroke="#3f8a3a" stroke-width="3"/>' +
        times(5, function (k) { return '<circle cx="' + (8 * Math.cos(k * 1.2566)).toFixed(1) + '" cy="' + (-8 + 8 * Math.sin(k * 1.2566)).toFixed(1) + '" r="6" fill="' + c + '"/>'; }) + '<circle cy="-8" r="4.5" fill="#fff"/></g></g>';
    }).join('');
    s += [[318, 120, '#ff6fa5'], [750, 165, '#ffa62b'], [970, 80, '#3d9bff']].map(function (b, i) {
      return '<g transform="translate(' + b[0] + ' ' + b[1] + ')"><g class="flit" style="animation-delay:-' + i * 2.6 + 's"><g class="flap" fill="' + b[2] + '"><ellipse cx="-9" cy="-3" rx="10" ry="8"/><ellipse cx="9" cy="-3" rx="10" ry="8"/></g><path d="M0 -10v17" stroke="#4a3426" stroke-width="4" stroke-linecap="round"/></g></g>';
    }).join('');
    return s + '</svg>';
  };

  /* ---------- the five places (ground line at y = 160) ---------- */
  function pine(x, y, k, dark) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><rect x="-5" y="-18" width="10" height="20" fill="#6b4428"/><g class="treetop" style="animation-delay:-' + (x % 7) * 0.4 + 's"><path d="M-34 -14L0 -58L34 -14Z" fill="' + (dark ? '#1f6b4a' : '#2c8a5b') + '"/><path d="M-28 -38L0 -78L28 -38Z" fill="' + (dark ? '#27805a' : '#37a06a') + '"/><path d="M-20 -62L0 -96L20 -62Z" fill="' + (dark ? '#2f9466' : '#48b879') + '"/></g></g>';
  }
  var PLACE = {
    Ci: function () {
      return '<g class="boat"><path d="M8 128h74l-13 24H24Z" fill="#b5562f"/><path d="M8 128h74l-3 6H12Z" fill="#e58a52"/><path d="M45 128V52" stroke="#4a3426" stroke-width="4"/><path d="M42 58Q8 88 12 120h30Z" fill="#fff4dd"/><path d="M48 66q32 22 30 54H48Z" fill="#ffd0e0"/><path d="M45 52l18 6l-18 7Z" fill="#ee2d73"/></g>' +
        '<g fill="#7b4f2e"><rect x="92" y="150" width="9" height="20"/><rect x="132" y="150" width="9" height="20"/><rect x="176" y="150" width="9" height="20"/></g>' +
        '<rect x="80" y="142" width="116" height="13" rx="3" fill="#b9854f"/><path d="M100 142v13M120 142v13M140 142v13M160 142v13M180 142v13" stroke="#7b4f2e" stroke-width="2"/>' +
        '<rect x="110" y="88" width="62" height="54" fill="#f2d3a2"/><path d="M100 92L141 56L182 92Z" fill="#2f7fd0"/><path d="M100 92L141 56V66L112 92Z" fill="#63a9ee"/><rect x="132" y="108" width="20" height="34" rx="9" fill="#7b4f2e"/><rect class="window" x="116" y="104" width="12" height="12" fill="#ffd76a"/>' +
        '<g stroke="#8a5a2e" stroke-width="2" fill="#d9a35f"><rect x="84" y="122" width="22" height="20"/><rect x="90" y="106" width="16" height="16"/></g><path d="M95 122v20M84 132h22" stroke="#8a5a2e" stroke-width="2"/>';
    },
    C1: function () {
      return pine(36, 150, 1.05, true) + pine(166, 150, 1.15, true) + pine(100, 146, 1.45) + pine(58, 160, .8) + pine(144, 160, .85) +
        '<g transform="translate(92 160)"><rect x="-4" y="-12" width="8" height="12" fill="#f6e6cc"/><path d="M-13 -10Q0 -30 13 -10Z" fill="#e0453a"/><circle cx="-4" cy="-16" r="2" fill="#fff"/><circle cx="5" cy="-14" r="1.6" fill="#fff"/></g>' +
        '<g class="peek" transform="translate(120 122)" font-family="Baloo 2" font-size="20" font-weight="700" fill="#fff6c9"><text x="-44" y="0">A</text><text x="12" y="-34">B</text><text x="24" y="14">C</text></g>';
    },
    C2: function () {
      return times(3, function (i) { return '<circle class="smoke" style="animation-delay:-' + i * 1.2 + 's" cx="143" cy="44" r="11" fill="#e8e2f2"/>'; }) +
        '<rect x="134" y="48" width="18" height="36" fill="#9a4b32"/><rect x="42" y="84" width="118" height="76" fill="#f0cf98"/><rect x="42" y="84" width="14" height="76" fill="#d9ae72"/>' +
        '<path d="M28 90L101 32L174 90Z" fill="#c8453b"/><path d="M28 90L101 32V46L46 90Z" fill="#e86a58"/><path d="M28 90h146" stroke="#8c2e28" stroke-width="5"/>' +
        '<rect x="88" y="114" width="30" height="46" rx="14" fill="#7b4f2e"/><circle cx="111" cy="138" r="2.6" fill="#ffd76a"/>' +
        '<g class="window" fill="#ffd76a" stroke="#7b4f2e" stroke-width="3"><rect x="55" y="108" width="24" height="24"/><rect x="127" y="108" width="24" height="24"/></g><path d="M67 108v24M55 120h24M139 108v24M127 120h24" stroke="#7b4f2e" stroke-width="2"/>' +
        '<g transform="translate(101 68)"><g class="gear"><circle r="13" fill="none" stroke="#ffd76a" stroke-width="8" stroke-dasharray="6 4.2"/><circle r="10" fill="#f6a800"/><circle r="3.5" fill="#7b4f2e"/></g></g>';
    },
    Cc: function () {
      function tent(x, w, h, a) {
        var t = 160 - h, m = x + w / 2;
        return '<rect x="' + (x + 6) + '" y="' + (t + h * .42) + '" width="' + (w - 12) + '" height="' + h * .58 + '" fill="#fff2df"/>' +
          '<path d="M' + x + ' ' + (t + h * .45) + 'L' + m + ' ' + t + 'L' + (x + w) + ' ' + (t + h * .45) + 'Z" fill="' + a + '"/>' +
          '<path d="M' + m + ' ' + t + 'L' + (x + w * .3) + ' ' + (t + h * .45) + 'H' + (x + w * .45) + 'ZM' + m + ' ' + t + 'L' + (x + w * .7) + ' ' + (t + h * .45) + 'H' + (x + w * .55) + 'Z" fill="#fff2df"/>' +
          '<path d="M' + (m - 11) + ' 160q0-' + h * .36 + ' 11-' + h * .38 + 'q11 2 11 ' + h * .38 + 'Z" fill="#6d3a6e"/>' +
          '<path d="M' + m + ' ' + t + 'v-14" stroke="#4a3426" stroke-width="3"/><path class="flag" d="M' + m + ' ' + (t - 14) + 'l18 5l-18 6Z" fill="#ffd76a"/>';
      }
      var cols = ['#ee2d73', '#f6a800', '#3d9bff', '#2fb36b'];
      return tent(10, 76, 88, '#3d9bff') + tent(64, 100, 118, '#ee2d73') + tent(146, 52, 66, '#2fb36b') +
        '<path d="M4 70Q100 108 196 64" fill="none" stroke="#4a3426" stroke-width="2"/>' +
        times(9, function (i) { var x = 12 + i * 21, y = 75 + 15 * Math.sin(i / 8 * Math.PI); return '<path class="flag" style="animation-delay:-' + i * 0.15 + 's" d="M' + x + ' ' + y + 'h14l-7 15Z" fill="' + cols[i % 4] + '"/>'; });
    },
    IA: function (lit) {
      return '<g fill="#a9a1c4"><rect x="22" y="52" width="40" height="108"/><rect x="138" y="52" width="40" height="108"/><rect x="58" y="62" width="84" height="30"/></g>' +
        '<g fill="#8a82a8"><rect x="22" y="52" width="10" height="108"/><rect x="138" y="52" width="10" height="108"/></g>' +
        '<path d="M16 56L42 16L68 56ZM132 56L158 16L184 56Z" fill="#6f3fc0"/><path d="M16 56L42 16V28L28 56ZM132 56L158 16V28L144 56Z" fill="#9566e0"/>' +
        '<path d="M62 160v-60q38-42 76 0v60Z" fill="' + (lit ? '#fff0ae' : '#3b2257') + '"/>' +
        (lit ? '<circle class="halo" cx="100" cy="120" r="60" fill="url(#mWarm)"/><path d="M62 160v-60l12 8v46ZM138 160v-60l-12 8v46Z" fill="#a06a3c"/>'
          : '<path d="M66 160v-57q34-36 68 0v57Z" fill="#a06a3c"/><path d="M100 76v84M78 90v70M122 90v70" stroke="#6b4428" stroke-width="3"/><circle cx="93" cy="126" r="4" fill="#ffd76a"/><circle cx="107" cy="126" r="4" fill="#ffd76a"/>') +
        '<g class="window" fill="#ffd76a"><rect x="35" y="76" width="13" height="18" rx="6"/><rect x="151" y="76" width="13" height="18" rx="6"/></g>' +
        '<path d="M42 16V2M158 16V2" stroke="#4a3426" stroke-width="3"/><path class="flag" d="M42 2l20 6l-20 6Z" fill="#ee2d73"/><path class="flag" d="M158 2l20 6l-20 6Z" fill="#f6a800"/>' +
        '<path d="M22 80h40M22 108h40M22 136h40M138 80h40M138 108h40M138 136h40" stroke="#8a82a8" stroke-width="2"/>';
    }
  };

  /* each place stands on its own little grass island; a lit place gets a lantern above it */
  A.place = function (id, lit, colour) {
    var lamp = lit ? '<g transform="translate(206 34)"><g class="bobber"><circle class="halo" cy="24" r="34" fill="url(#mWarm)"/><rect x="-9" y="3" width="18" height="6" rx="2" fill="#4a3426"/>' +
      '<ellipse cy="24" rx="16" ry="18" fill="' + colour + '" stroke="#fff" stroke-width="3"/><ellipse cy="24" rx="6" ry="9" fill="#fff6c9"/><rect x="-8" y="40" width="16" height="5" rx="2" fill="#4a3426"/><path d="M0 45v10" stroke="#ffb300" stroke-width="4" stroke-linecap="round"/></g></g>' : '';
    return '<svg class="place" viewBox="0 0 232 178" aria-hidden="true"><ellipse cx="116" cy="170" rx="106" ry="12" fill="#1d4d1a" opacity=".22"/>' +
      '<path d="M8 158v7a108 17 0 0 0 216 0v-7Z" fill="#b9854f"/><ellipse cx="116" cy="158" rx="108" ry="17" fill="#c4ee8c" stroke="#fff" stroke-width="3"/>' +
      '<g transform="translate(12 0)">' + PLACE[id](lit) + '</g>' + lamp + '</svg>';
  };

  /* ---------- title screen: the festival night ---------- */
  var COLS = ['#ff5c9a', '#ffc53d', '#4fb0ff', '#4fd18b', '#b98cff'];

  /* a festival friend holding a lantern; feet at (0,0) */
  function friend(x, y, kind, k, flip, colour, delay) {
    var c = { rabbit: ['#f4eefb', '#ffb9d0'], bear: ['#c4874f', '#f3d3a6'], cat: ['#ffa94d', '#fff0d6'], panda: ['#ffffff', '#2f2a44'] }[kind];
    var dark = kind === 'panda' ? '#2f2a44' : c[0];
    var ears = kind === 'rabbit'
      ? '<g fill="' + c[0] + '"><ellipse cx="-17" cy="-140" rx="11" ry="34" transform="rotate(-10 -17 -140)"/><ellipse cx="17" cy="-140" rx="11" ry="34" transform="rotate(10 17 -140)"/></g><g fill="' + c[1] + '"><ellipse cx="-17" cy="-140" rx="5" ry="23" transform="rotate(-10 -17 -140)"/><ellipse cx="17" cy="-140" rx="5" ry="23" transform="rotate(10 17 -140)"/></g>'
      : kind === 'cat' ? '<path d="M-36 -96L-31 -132L-8 -114ZM36 -96L31 -132L8 -114Z" fill="' + c[0] + '"/><path d="M-30 -104L-28 -122L-17 -112ZM30 -104L28 -122L17 -112Z" fill="#ff9fb8"/>'
        : '<g fill="' + dark + '"><circle cx="-27" cy="-112" r="15"/><circle cx="27" cy="-112" r="15"/></g>';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -k : k) + ' ' + k + ')"><ellipse cy="2" rx="48" ry="9" fill="#000" opacity=".25"/><g class="hopper" style="animation-delay:-' + delay + 's">' +
      '<g fill="' + dark + '"><ellipse cx="-18" cy="-5" rx="16" ry="9"/><ellipse cx="18" cy="-5" rx="16" ry="9"/></g>' +
      '<ellipse cy="-36" rx="30" ry="34" fill="' + c[0] + '"/><ellipse cy="-30" rx="18" ry="22" fill="' + (kind === 'panda' ? '#f1ecfa' : c[1]) + '"/>' +
      ears + '<circle cy="-86" r="37" fill="' + c[0] + '"/>' +
      (kind === 'panda' ? '<ellipse cx="-14" cy="-90" rx="10" ry="13" fill="#2f2a44" transform="rotate(30 -14 -90)"/><ellipse cx="14" cy="-90" rx="10" ry="13" fill="#2f2a44" transform="rotate(-30 14 -90)"/>' : '') +
      '<g class="blinker"><circle cx="-13" cy="-90" r="6" fill="#231f20"/><circle cx="13" cy="-90" r="6" fill="#231f20"/><circle cx="-11" cy="-92" r="2.2" fill="#fff"/><circle cx="15" cy="-92" r="2.2" fill="#fff"/></g>' +
      '<g fill="#ff7fa3" opacity=".55"><circle cx="-23" cy="-76" r="6"/><circle cx="23" cy="-76" r="6"/></g>' +
      '<ellipse cy="-79" rx="4.5" ry="3.2" fill="#5a3140"/><path d="M-9 -72q9 10 18 0" fill="none" stroke="#5a3140" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="-30" cy="-46" rx="8" ry="17" fill="' + dark + '" transform="rotate(28 -30 -46)"/>' +
      /* raised arm with a stick and lantern */
      '<path d="M22 -52L48 -74" stroke="' + dark + '" stroke-width="15" stroke-linecap="round"/><path d="M46 -66L66 -128" stroke="#8a5a2e" stroke-width="5" stroke-linecap="round"/>' +
      '<g transform="translate(66 -128)"><g class="hang" style="animation-delay:-' + delay + 's"><circle cy="28" r="42" fill="url(#mWarm)"/><path d="M0 0v10" stroke="#8a5a2e" stroke-width="2"/><ellipse cy="28" rx="17" ry="19" fill="' + colour + '"/><path d="M0 9c-10 9-10 29 0 38M0 9c10 9 10 29 0 38" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/><ellipse cy="28" rx="6" ry="10" fill="#fff6c9"/><rect x="-8" y="7" width="16" height="5" rx="2" fill="#4a3426"/><rect x="-8" y="44" width="16" height="5" rx="2" fill="#4a3426"/></g></g>' +
      '</g></g>';
  }

  A.festival = function () {
    var s = '<svg class="island" viewBox="0 0 1280 656" aria-hidden="true"><defs>' +
      grad('fSky', '#1b1d63', '#ee8a9c') + grad('fHill', '#553b96', '#32216a') + grad('fGround', '#3c8a63', '#1c4a39') + grad('fLake', '#6a66c8', '#232f70') +
      glow('mMoon', '#fff3c4') + glow('mWarm', '#ffd76a') + '</defs><rect width="1280" height="656" fill="url(#fSky)"/>';
    s += times(60, function (i) { return '<circle class="star" cx="' + (i * 263 % 1275) + '" cy="' + (i * 97 % 300 + 6) + '" r="' + (i % 5 ? 1.3 : 2.6) + '" fill="#fff" style="animation-delay:-' + (i % 9) * 0.3 + 's"/>'; });
    /* big soft moon behind the sign */
    s += '<circle cx="640" cy="250" r="330" fill="url(#mMoon)" opacity=".5"/><circle cx="640" cy="250" r="205" fill="#fff1c9" opacity=".22"/>';
    s += [[170, 215, 58], [1105, 205, 64], [985, 330, 38]].map(function (f, k) {
      return '<g transform="translate(' + f[0] + ' ' + f[1] + ')"><g class="burst-fw" style="animation-delay:' + k * 1.2 + 's">' +
        times(12, function (i) { return '<g transform="rotate(' + i * 30 + ')"><path d="M0 -' + f[2] * 0.45 + 'V-' + f[2] + '" stroke="' + COLS[k] + '" stroke-width="5" stroke-linecap="round"/><circle cy="-' + f[2] * 1.2 + '" r="3.5" fill="#fff"/></g>'; }) + '</g></g>';
    }).join('');
    s += times(10, function (i) { var x = [70, 160, 250, 330, 90, 1190, 1100, 1010, 930, 1210][i], y = 420 - i % 3 * 55; return '<g transform="translate(' + x + ' ' + y + ') scale(' + (0.6 + i % 3 * 0.22) + ')"><g class="skylantern" style="animation-delay:-' + i * 1.7 + 's;animation-duration:' + (13 + i % 4 * 3) + 's"><circle r="30" fill="url(#mWarm)" opacity=".7"/><path d="M-9 -13h18l4 22h-26Z" fill="#ffb347"/><ellipse cy="9" rx="8" ry="3" fill="#fff3bf"/></g></g>'; });
    /* hills with the festival far behind */
    s += '<path d="M0 455Q190 360 400 440T830 440T1280 415V656H0Z" fill="url(#fHill)"/>';
    s += '<g transform="translate(34 348) scale(.82)">' + PLACE.Cc() + '</g><g transform="translate(1080 340) scale(.82)">' + PLACE.IA(true) + '</g>';
    s += '<path d="M0 505Q320 450 640 505T1280 495V656H0Z" fill="url(#fGround)"/>';
    s += pine(250, 530, .75, true) + pine(294, 544, .55) + pine(1026, 532, .75, true) + pine(982, 548, .55);
    s += '<ellipse cx="640" cy="640" rx="340" ry="62" fill="url(#fLake)"/>';
    s += times(8, function (i) { return '<g transform="translate(' + (370 + i * 157 % 500) + ' ' + (608 + i % 4 * 13) + ')"><path class="wave" style="animation-delay:-' + i * 0.5 + 's" d="M0 0q12-7 24 0t24 0" fill="none" stroke="#cfe3ff" stroke-width="3" stroke-linecap="round" opacity=".6"/></g>'; });
    s += times(4, function (i) { return '<g transform="translate(' + [390, 480, 800, 890][i] + ' ' + (622 + (i === 1 || i === 2 ? 16 : 0)) + ')"><g class="bobber" style="animation-delay:-' + i * 0.7 + 's"><circle cy="-8" r="28" fill="url(#mWarm)"/><path d="M-18 0h36l-7 10h-22Z" fill="#8a4f2a"/><rect x="-8" y="-18" width="16" height="18" rx="6" fill="' + COLS[i] + '"/><ellipse cy="-9" rx="3" ry="5" fill="#fff6c9"/></g></g>'; });
    /* lantern strings from both top corners, leaving the middle clear */
    s += [[-10, 30, 220, 150, 500, 24], [780, 24, 1060, 150, 1290, 30]].map(function (c, k) {
      return '<path d="M' + c[0] + ' ' + c[1] + 'Q' + c[2] + ' ' + c[3] + ' ' + c[4] + ' ' + c[5] + '" fill="none" stroke="#c9a15f" stroke-width="3"/>' + times(4, function (i) {
        var t = (i + 0.7) / 4.4, u = 1 - t, x = u * u * c[0] + 2 * u * t * c[2] + t * t * c[4], y = u * u * c[1] + 2 * u * t * c[3] + t * t * c[5], col = COLS[(i + k * 2) % 5];
        return '<g transform="translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ')"><g class="hang" style="animation-delay:-' + (i * 0.4 + k) + 's"><circle cy="34" r="46" fill="url(#mWarm)" opacity=".55"/><path d="M0 0v12" stroke="#c9a15f" stroke-width="3"/><ellipse cy="34" rx="21" ry="23" fill="' + col + '"/><path d="M0 11c-12 10-12 36 0 46M0 11c12 10 12 36 0 46" fill="none" stroke="#fff" stroke-width="2" opacity=".55"/><ellipse cy="34" rx="8" ry="12" fill="#fff6c9"/><rect x="-10" y="9" width="20" height="6" rx="2" fill="#4a3426"/><rect x="-10" y="54" width="20" height="6" rx="2" fill="#4a3426"/><path d="M0 60v12" stroke="#ffd76a" stroke-width="4"/></g></g>';
      });
    }).join('');
    s += times(14, function (i) { return '<g transform="translate(' + (50 + i * 211 % 1180) + ' ' + (470 + i * 67 % 160) + ')"><g class="firefly" style="animation-delay:-' + i * 0.8 + 's;animation-duration:' + (5 + i % 4) + 's"><circle r="9" fill="url(#mWarm)"/><circle r="2.4" fill="#fffbe0"/></g></g>'; });
    /* friends who have come to the festival */
    s += friend(105, 622, 'rabbit', 1.12, false, '#ff5c9a', 0) + friend(268, 640, 'bear', 1.05, false, '#4fb0ff', 0.6) +
      friend(1012, 640, 'panda', 1.05, true, '#4fd18b', 1.1) + friend(1176, 622, 'cat', 1.12, true, '#ffc53d', 1.6);
    return s + '</svg>';
  };

  /* small colour pictures of the five places, for the progress strip */
  var CHIP = {
    Ci: '<path d="M2 34q6-4 11 0t11 0t11 0t11 0v8H2Z" fill="#3d9bff"/><path d="M9 27h30l-6 9H15Z" fill="#b5562f"/><path d="M24 27V5" stroke="#5c3b1d" stroke-width="2.5"/><path d="M22 7Q9 16 11 24h11Z" fill="#ffb347"/><path d="M26 10q12 8 11 14H26Z" fill="#ff5c9a"/>',
    C1: '<rect x="11" y="32" width="5" height="8" fill="#8a5a2e"/><rect x="31" y="31" width="5" height="9" fill="#8a5a2e"/><path d="M2 34L13 12L24 34Z" fill="#1f8a5a"/><path d="M21 34L33 6L46 34Z" fill="#2fb36b"/><path d="M27 20l6-14l6 14Z" fill="#62d494"/><circle cx="23" cy="36" r="4" fill="#e0453a"/>',
    C2: '<rect x="33" y="8" width="6" height="12" fill="#9a4b32"/><rect x="9" y="20" width="30" height="20" fill="#ffd9a0"/><path d="M3 22L24 5L45 22Z" fill="#e0453a"/><rect x="20" y="27" width="9" height="13" rx="4" fill="#8a5a2e"/><rect x="12" y="25" width="6" height="6" fill="#4fb0ff"/><rect x="31" y="25" width="6" height="6" fill="#4fb0ff"/><circle cx="24" cy="16" r="4" fill="#ffc53d"/>',
    Cc: '<path d="M7 22h34v18H7Z" fill="#fff2df"/><path d="M3 23L24 7L45 23Z" fill="#ee2d73"/><path d="M24 7L15 23h6ZM24 7l9 16h-6Z" fill="#fff2df"/><path d="M19 40q0-13 5-13t5 13Z" fill="#7a3f8c"/><path d="M24 7V1l9 3l-9 3" fill="#f6a800" stroke="#5c3b1d" stroke-width="1"/>',
    IA: '<rect x="5" y="16" width="10" height="24" fill="#b9b1d6"/><rect x="33" y="16" width="10" height="24" fill="#b9b1d6"/><rect x="14" y="20" width="20" height="20" fill="#d3cdea"/><path d="M2 17L10 3L18 17ZM30 17L38 3L46 17Z" fill="#8a3fc4"/><path d="M17 40V30q7-9 14 0v10Z" fill="#ffc53d"/><circle cx="24" cy="24" r="2.5" fill="#ee2d73"/>'
  };
  A.chip = function (id) { return '<svg viewBox="0 0 48 42" aria-hidden="true">' + CHIP[id] + '</svg>'; };

  /* ---------- settings behind story, tour, result and gate screens ---------- */
  var SKY = {
    festival: ['#1b1d63', '#e2679a'], wind: ['#2b2a78', '#f08a5d'], party: ['#2a1a6e', '#d85c9e'], gate: ['#1c0f52', '#8b4fd0'],
    dock: ['#6cc4ff', '#e8f7ff'], woods: ['#9fe3cf', '#f2fff6'], workshop: ['#ffd27a', '#fff5df'], square: ['#ff9fc2', '#fff0f5']
  };
  var NIGHT = { festival: 1, wind: 1, party: 1, gate: 1 };

  function burstAt(x, y, r, k, delay) {
    return '<g transform="translate(' + x + ' ' + y + ')"><g class="burst-fw" style="animation-delay:' + delay + 's">' +
      times(12, function (i) { return '<g transform="rotate(' + i * 30 + ')"><path d="M0 -' + r * 0.45 + 'V-' + r + '" stroke="' + COLS[k] + '" stroke-width="5" stroke-linecap="round"/><circle cy="-' + r * 1.2 + '" r="3.5" fill="#fff"/></g>'; }) + '</g></g>';
  }
  function strings() {
    return [[-10, 20, 300, 120, 640, 34], [610, 34, 950, 120, 1260, 20]].map(function (c, k) {
      return '<path d="M' + c[0] + ' ' + c[1] + 'Q' + c[2] + ' ' + c[3] + ' ' + c[4] + ' ' + c[5] + '" fill="none" stroke="#8a6a45" stroke-width="3"/>' + times(5, function (i) {
        var t = (i + 0.5) / 5, u = 1 - t, x = u * u * c[0] + 2 * u * t * c[2] + t * t * c[4], y = u * u * c[1] + 2 * u * t * c[3] + t * t * c[5], col = COLS[(i + k * 2) % 5];
        return '<g transform="translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ')"><g class="hang" style="animation-delay:-' + (i * 0.4 + k) + 's"><circle cy="30" r="38" fill="url(#cWarm)" opacity=".6"/><path d="M0 0v12" stroke="#8a6a45" stroke-width="3"/><ellipse cy="30" rx="17" ry="19" fill="' + col + '"/><path d="M0 11c-10 8-10 30 0 38M0 11c10 8 10 30 0 38" fill="none" stroke="#fff" stroke-width="2" opacity=".55"/><ellipse cy="30" rx="6" ry="10" fill="#fff6c9"/><rect x="-8" y="8" width="16" height="5" rx="2" fill="#4a3426"/><rect x="-8" y="47" width="16" height="5" rx="2" fill="#4a3426"/></g></g>';
      });
    }).join('');
  }
  function clouds() {
    return times(4, function (i) { return '<g transform="translate(' + (130 + i * 330) + ' ' + (150 + i % 2 * 40) + ')"><g class="cloud" style="animation-delay:-' + i * 7 + 's" fill="#fff" opacity=".9"><ellipse rx="66" ry="22"/><ellipse cx="34" cy="-14" rx="40" ry="26"/><ellipse cx="-28" cy="-8" rx="30" ry="18"/></g></g>'; });
  }
  function sun() {
    return '<g transform="translate(1140 110)"><g class="rays">' + times(12, function (i) { return '<path transform="rotate(' + i * 30 + ')" d="M-7 -58L0 -88L7 -58Z" fill="#ffd23f"/>'; }) + '</g><circle r="50" fill="#ffe066"/><g fill="#8a5200"><circle cx="-16" cy="-8" r="5"/><circle cx="16" cy="-8" r="5"/></g><path d="M-18 12q18 18 36 0" fill="none" stroke="#8a5200" stroke-width="5" stroke-linecap="round"/></g>';
  }
  function flyers(n, y, bird) {
    return times(n, function (i) {
      var c = COLS[i % 5];
      return '<g transform="translate(' + (120 + i * 250) + ' ' + (y + i % 3 * 46) + ')"><g class="flit" style="animation-delay:-' + i * 1.9 + 's">' +
        (bird ? '<path class="flap" d="M-22 0q11-14 22 0q11-14 22 0" fill="none" stroke="#2f4a6e" stroke-width="4" stroke-linecap="round"/>'
          : '<g class="flap"><ellipse cx="-10" cy="-3" rx="11" ry="9" fill="' + c + '"/><ellipse cx="10" cy="-3" rx="11" ry="9" fill="' + c + '"/></g><path d="M0 -10v18" stroke="#4a3426" stroke-width="4" stroke-linecap="round"/>') + '</g></g>';
    });
  }
  function ground(a, b) {
    return '<path d="M0 392Q190 320 420 388T840 380T1248 370V510H0Z" fill="' + a + '"/><path d="M0 446Q320 400 640 448T1248 436V510H0Z" fill="' + b + '"/>';
  }
  function at(x, y, k, art) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + art + '</g>'; }
  function village() {
    return times(30, function (i) { var x = 14 + i * 42 + i % 3 * 6, y = 372 + i % 4 * 7; return '<path d="M' + x + ' ' + y + 'l11 -10l11 10v18h-22Z" fill="#1f1650"/><rect class="window" style="animation-delay:-' + i * 0.6 + 's" x="' + (x + 8) + '" y="' + (y + 4) + '" width="6" height="7" fill="#ffd76a"/>'; });
  }
  function fireflies() {
    return times(16, function (i) { return '<g transform="translate(' + (40 + i * 211 % 1180) + ' ' + (300 + i * 67 % 180) + ')"><g class="firefly" style="animation-delay:-' + i * 0.8 + 's;animation-duration:' + (5 + i % 4) + 's"><circle r="9" fill="url(#cWarm)"/><circle r="2.4" fill="#fffbe0"/></g></g>'; });
  }
  function rising(n) {
    return times(n, function (i) { return '<g transform="translate(' + (40 + i * 353 % 1180) + ' ' + (390 - i % 3 * 36) + ') scale(' + (0.6 + i % 3 * 0.24) + ')"><g class="skylantern" style="animation-delay:-' + i * 1.6 + 's;animation-duration:' + (13 + i % 4 * 3) + 's"><circle r="30" fill="url(#cWarm)" opacity=".7"/><path d="M-9 -13h18l4 22h-26Z" fill="#ffb347"/><ellipse cy="9" rx="8" ry="3" fill="#fff3bf"/></g></g>'; });
  }

  var SET = {
    festival: function () {
      return burstAt(1130, 180, 56, 1, 0) + burstAt(110, 190, 46, 2, 1.6) + rising(8) + ground('#3d2a7c', '#24184f') + village() +
        at(1010, 318, .9, PLACE.Cc()) + pine(60, 470, 1.1, true) + pine(130, 488, .8) + fireflies() + strings();
    },
    wind: function () {
      var gusts = times(6, function (i) { return '<g transform="translate(' + (i % 2 ? 520 : -40) + ' ' + (105 + i * 52) + ')"><path class="gust" style="animation-delay:-' + i * 0.7 + 's" d="M0 0q90-30 180 0t180 0q50-6 46-30t-34-16" fill="none" stroke="#fff" stroke-width="' + (3 + i % 3) + '" stroke-linecap="round"/></g>'; });
      var leaves = times(16, function (i) { return '<g transform="translate(' + (i * 97 % 900) + ' ' + (110 + i * 53 % 320) + ')"><g class="blown" style="animation-delay:-' + i * 0.55 + 's"><path d="M0 0q11-13 24 0q-11 13-24 0Z" fill="' + ['#ffc53d', '#ff8a5b', '#8fe08f'][i % 3] + '"/></g></g>'; });
      return rising(6) + ground('#3d2a7c', '#24184f') + village() + pine(80, 476, 1.15, true) + pine(1170, 470, 1.2, true) + gusts + leaves + strings();
    },
    party: function () {
      var confetti = times(48, function (i) { return '<g transform="translate(' + (i * 137 % 1240) + ' ' + (-30 - i % 5 * 8) + ')"><rect class="paper" style="animation-delay:-' + (i * 0.37).toFixed(2) + 's;animation-duration:' + (4 + i % 4) + 's" width="10" height="16" rx="2" fill="' + COLS[i % 5] + '"/></g>'; });
      return burstAt(120, 150, 70, 0, 0) + burstAt(1125, 140, 74, 1, .9) + burstAt(170, 330, 44, 3, 1.8) + burstAt(1080, 320, 48, 2, 2.6) + ground('#3d2a7c', '#24184f') + village() + fireflies() + confetti;
    },
    gate: function () {
      return burstAt(150, 170, 62, 2, 0) + burstAt(1100, 180, 66, 0, 1.3) + rising(7) + ground('#2f1f6a', '#1b1145') + at(44, 270, 1.15, PLACE.IA(true)) + at(960, 270, 1.15, PLACE.IA(true)) + fireflies() + strings();
    },
    dock: function () {
      return sun() + clouds() + flyers(4, 200, true) + ground('#8fd08a', '#5fb36a') +
        '<path d="M0 436Q320 406 624 440T1248 426V510H0Z" fill="#3d9bff"/>' +
        times(14, function (i) { return '<g transform="translate(' + (20 + i * 90) + ' ' + (458 + i % 3 * 15) + ')"><path class="wave" style="animation-delay:-' + i * 0.4 + 's" d="M0 0q12-8 24 0t24 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/></g>'; }) +
        at(1000, 306, 1.05, PLACE.Ci());
    },
    woods: function () {
      return sun() + clouds() + flyers(5, 190) + ground('#7ccf8c', '#3f9e63') + pine(60, 440, 1.6, true) + pine(150, 466, 1.1) + pine(1190, 440, 1.7, true) + pine(1095, 468, 1.15) + pine(1005, 476, .8) + pine(240, 486, .75);
    },
    workshop: function () {
      var gear = function (x, y, r, c) { return '<g transform="translate(' + x + ' ' + y + ')"><g class="gear"><circle r="' + r + '" fill="none" stroke="' + c + '" stroke-width="' + r * .5 + '" stroke-dasharray="' + r * .45 + ' ' + r * .335 + '"/><circle r="' + r * .82 + '" fill="' + c + '"/><circle r="' + r * .3 + '" fill="#fff5df"/></g></g>'; };
      return clouds() + gear(90, 150, 52, '#e59a2c') + gear(170, 218, 30, '#c8453b') + gear(1150, 160, 60, '#d9812f') + gear(1062, 232, 28, '#e59a2c') + ground('#a8d67a', '#6fae55') + at(985, 300, 1.15, PLACE.C2()) + pine(70, 478, 1) + pine(146, 492, .7);
    },
    square: function () {
      var balloons = times(8, function (i) { return '<g transform="translate(' + (60 + i * 163) + ' ' + (420 - i % 3 * 30) + ')"><g class="skylantern" style="animation-delay:-' + i * 1.8 + 's;animation-duration:' + (12 + i % 3 * 3) + 's"><ellipse rx="22" ry="27" fill="' + COLS[i % 5] + '"/><ellipse cx="-8" cy="-9" rx="5" ry="8" fill="#fff" opacity=".6"/><path d="M0 27q-8 16 0 30t0 24" fill="none" stroke="#6d3a6e" stroke-width="2"/></g></g>'; });
      return clouds() + balloons + ground('#b58ae0', '#7f5cc0') + at(30, 300, 1.1, PLACE.Cc()) + at(995, 300, 1.1, PLACE.Cc()) + strings();
    }
  };

  A.scene = function (kind) {
    if (kind === 'owl') kind = 'wind';
    if (!SET[kind]) kind = 'dock';
    var s = '<svg class="scene" viewBox="0 0 1248 510" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
      grad('cSky-' + kind, SKY[kind][0], SKY[kind][1]) + glow('cWarm', '#ffd76a') + glow('mWarm', '#ffd76a') + '</defs><rect width="1248" height="510" fill="url(#cSky-' + kind + ')"/>';
    if (NIGHT[kind]) s += times(46, function (i) { return '<circle class="star" cx="' + (i * 193 % 1240) + '" cy="' + (i * 71 % 260 + 8) + '" r="' + (i % 4 ? 1.4 : 2.8) + '" fill="#fff" style="animation-delay:-' + (i % 7) * 0.4 + 's"/>'; }) +
      '<circle cx="624" cy="230" r="280" fill="#fff1c9" opacity=".1"/>';
    return s + SET[kind]() + '</svg>';
  };

  A.padlock = function () {
    return '<svg class="padlock" viewBox="0 0 60 70" aria-hidden="true"><path d="M15 32V22a15 15 0 0 1 30 0v10" fill="none" stroke="#e8e4f4" stroke-width="8"/><rect x="7" y="30" width="46" height="36" rx="10" fill="#f6a800" stroke="#fff" stroke-width="4"/><circle cx="30" cy="45" r="6" fill="#5b3a00"/><path d="M30 48v9" stroke="#5b3a00" stroke-width="5" stroke-linecap="round"/></svg>';
  };
})();
