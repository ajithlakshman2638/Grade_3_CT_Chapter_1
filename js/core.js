/* ==========================================================
   core.js - saved progress, music, voice, sounds, effects,
   stage scaling. Adapted from the sample project's core.js.
   ========================================================== */
(function () {
  'use strict';
  var App = window.App;
  var KEY = 'ulipsu.ct.CT_G3_01.v1';

  App.$ = function (sel, root) { return (root || document).querySelector(sel); };
  App.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  App.el = function (tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };

  /* ---------- saved progress (this browser) ---------- */
  App.fresh = function () {
    return { view: 'title', st: null, i: 0, pos: {}, done: {}, ui: {}, items: {}, badges: {}, lit: {}, ia: { resp: {}, submitted: false },
      results: {}, confidence: null, lv: {}, slips: {}, unlockAll: false, prize: false, muted: false, music: true };
  };
  App.load = function () {
    var s = App.fresh();
    try {
      var d = JSON.parse(localStorage.getItem(KEY));
      if (d) Object.keys(s).forEach(function (k) { if (d[k] != null) s[k] = d[k]; });
    } catch (e) { /* storage blocked: play on without saving */ }
    return s;
  };
  App.save = function () {
    try { localStorage.setItem(KEY, JSON.stringify(App.S)); } catch (e) { /* ignore */ }
  };
  App.wipe = function () { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } };

  /* ---------- background music (loops; drops while a voice is speaking) ---------- */
  var FULL = 0.45, LOW = 0.12;
  var music = new Audio('Assets/Audio/BGM.mp3'), fade = null;
  music.loop = true; music.preload = 'auto'; music.volume = FULL;
  App.music = music;
  function level(to) {
    clearInterval(fade);
    fade = setInterval(function () {
      var d = to - music.volume;
      if (Math.abs(d) < 0.04) { music.volume = to; clearInterval(fade); } else music.volume += d > 0 ? 0.03 : -0.03;
    }, 30);
  }
  /* browsers only allow sound after the first tap or key press */
  App.syncMusic = function () {
    if (!App.S || App.S.muted || !App.S.music || document.hidden) { music.pause(); return; }
    var p = music.play();
    if (p && p.catch) p.catch(function () { /* try again on the next tap */ });
  };
  /* Music is asked to play as soon as the page opens. A browser that blocks
     sound before the first touch starts it on that touch, wherever it lands. */
  function unlock() { if (music.paused) App.syncMusic(); }
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (ev) { document.addEventListener(ev, unlock, true); });
  document.addEventListener('visibilitychange', function () { App.syncMusic(); if (document.hidden) App.stopVoice(); });

  /* ---------- voice-over ---------- */
  var voice = new Audio();
  App.voice = voice;
  function talking(on) { document.getElementById('app').classList.toggle('is-talking', on); level(on ? LOW : FULL); }
  voice.addEventListener('playing', function () { talking(true); });
  voice.addEventListener('pause', function () { talking(false); }); /* also fires when a clip ends */
  var clip = 0;
  App.stopVoice = function () { voice.pause(); };
  /* done: the clip finished (or cannot play). blocked: the browser wants a tap first. */
  App.play = function (id, done, blocked) {
    App.stopVoice();
    var mine = ++clip;
    function finish() { if (mine === clip && done) done(); }
    voice.onended = voice.onerror = null;
    if (!id || App.S.muted) { finish(); return; }
    voice.src = 'Assets/Audio/VO/' + id + '.mp3';
    voice.onended = voice.onerror = finish;
    var p = voice.play();
    if (p && p.catch) p.catch(function (err) {
      if (mine !== clip) return;
      if (err && err.name === 'NotAllowedError') { if (blocked) blocked(); }
      else if (!err || err.name !== 'AbortError') finish();
    });
  };

  /* ---------- little sound effects (made in code) ---------- */
  var ac = null;
  App.sfx = function (kind) {
    if (App.S.muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var notes = { ok: [660, 880], no: [260, 200], pop: [520], win: [523, 659, 784, 1047] }[kind] || [440];
      notes.forEach(function (f, i) {
        var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.11;
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.2);
      });
    } catch (e) { /* no audio device */ }
  };

  /* stars that fly out of a right answer */
  App.burst = function (node, n) {
    if (!node) return;
    var app = document.getElementById('app'), r = node.getBoundingClientRect(), a = app.getBoundingClientRect();
    var x = (r.left + r.width / 2 - a.left) / App.scale, y = (r.top + r.height / 2 - a.top) / App.scale;
    for (var i = 0; i < (n || 10); i++) {
      var s = App.el('i', 'burst', i % 3 ? '\u2605' : '\u2726'), ang = Math.PI * 2 * i / (n || 10), d = 60 + Math.random() * 60;
      s.style.left = x + 'px'; s.style.top = y + 'px';
      s.style.setProperty('--x', Math.cos(ang) * d + 'px'); s.style.setProperty('--y', Math.sin(ang) * d - 30 + 'px');
      app.appendChild(s);
      setTimeout(s.remove.bind(s), 900);
    }
  };

  App.confetti = function (n) {
    var host = document.getElementById('app');
    var colours = ['#410099', '#f6a800', '#ee2d73', '#1f9d8b', '#4aa3ff'];
    for (var i = 0; i < (n || 60); i++) {
      var c = App.el('i', 'confetti');
      c.style.left = Math.random() * 100 + '%';
      c.style.width = 8 + Math.random() * 8 + 'px'; c.style.height = 10 + Math.random() * 10 + 'px';
      c.style.background = colours[i % colours.length];
      c.style.animationDelay = Math.random() * 0.7 + 's';
      host.appendChild(c);
      setTimeout(c.remove.bind(c), 3400);
    }
  };

  /* ---------- fixed 16:9 stage, scaled to the window ---------- */
  App.scale = 1;
  App.fit = function () {
    var w = window.innerWidth, h = window.innerHeight;
    App.scale = Math.min(w / 1280, h / 720);
    document.getElementById('app').style.transform = 'scale(' + App.scale + ') translate(-50%,-50%)';
    document.getElementById('rotateMsg').classList.toggle('is-show', h > w && w < 1100);
  };
})();
