/* Solves each puzzle from its data and compares with the stored answer.
   Run:  node tools/check_answers.js */
require('../js/content.js');
var App = globalThis.App, fails = 0, checked = 0;
var NAMES = ['ZERO','ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','TEN','ELEVEN','TWELVE','THIRTEEN','FOURTEEN','FIFTEEN','SIXTEEN','SEVENTEEN','EIGHTEEN','NINETEEN','TWENTY','TWENTYONE'];
var shift = function (w, k) { return w.replace(/[A-Z]/g, function (c) { return String.fromCharCode((c.charCodeAt(0) - 65 + k + 26) % 26 + 65); }); };
var vowels = function (w) { return w.split('').filter(function (c) { return 'AEIOU'.indexOf(c) >= 0; }).length; };
var nameOf = function (opt) { return opt.split(' ').pop(); };
function only(list) { if (list.length !== 1) throw new Error('not exactly one answer: ' + JSON.stringify(list)); return list[0]; }
function where(opts, test) { return opts.map(function (o, i) { return test(o, i) ? i : -1; }).filter(function (i) { return i >= 0; }); }
function spell(word, have) { return word.split('').every(function (c) { return have.indexOf(c) >= 0; }); }
function circles(v) { return v.tiles.filter(function (t) { return t[1] === 'circle'; }).map(function (t) { return t[0]; }); }
function spellOnce(word, have) { var pool = have.slice(); return word.split('').every(function (c) { var i = pool.indexOf(c); if (i < 0) return false; pool.splice(i, 1); return true; }); }

var solvers = {
  'G3-C1-A1-V': function (s) { return shift(s.from, s.key) === s.answer; },
  'G3-C1-A2-V': function (s) { return shift(s.from, s.key) === s.answer; },
  'G3-C1-A4': function (s) { return s.opts[s.a] === '25'; },
  'G3-C1-A3-V': function (s) { return shift(s.plain, s.a) === s.coded; },
  'G3-C1-A3-V2': function (s) { return shift(s.plain, s.a) === s.coded; },
  'G3-C1-Q01-V': function (s) { return s.letters.indexOf(s.word) >= 0; },
  'G3-C1-Q07-V': function (s) { return s.items.slice().sort().join() === s.answer.join(); },
  'G3-C1-Q08-V': function (s) { return spell(s.word, s.tiles.filter(function (t) { return t[1] === 'circle'; }).map(function (t) { return t[0]; })); },
  'G3-C1-Q08': function (s) { return only(where(s.opts, function (o) { return spellOnce(nameOf(o), circles(s.visual)); })) === s.a; },
  'G3-C1-Q08-V2': function (s) { return only(where(s.opts, function (o) { return spellOnce(nameOf(o), circles(s.visual)); })) === s.a; },
  'G3-C1-Q03-V': function (s) { var b = s.visual.items[2]; var word = b[1] ? b[0] : b[2], digit = b[1] ? b[2] : b[0]; return s.opts[s.a] === NAMES[word] + digit; },
  'G3-C1-Q04-V': function (s) { var p = s.visual.in.split('-'), start = NAMES.indexOf(p[0]), out = []; for (var i = 0; i < +p[1]; i++) out.push(start + i); return s.opts[s.a] === out.join(' '); },
  'G3-C1-Q06': function (s) { return s.opts[s.a] === 'icon:plane'; },
  'G3-C1-Q06-V': function (s) { return s.opts[s.a] === 'icon:boat'; },
  'G3-C1-Q13': function (s) { return where(s.opts, function (o) { return NAMES[+o].length === 5; }).join() === s.a.join(); },
  'G3-C1-Q12': function (s) { return only(where(s.opts, function (o) { return vowels(nameOf(o)) === 1; })) === s.a; },
  'G3-C1-Q12-V': function (s) { return only(where(s.opts, function (o) { return vowels(nameOf(o)) === 1; })) === s.a; },
  'G3-C1-CC-V1': function (s) { return s.items.slice().sort().join() === s.answer.slice().sort().join(); },
  'G3-C1-Q05-V': function (s) {
    var n = {}; s.visual.items.forEach(function (x) { n[x] = (n[x] || 0) + 1; });
    var max = Math.max.apply(null, Object.keys(n).map(function (k) { return n[k]; }));
    return only(Object.keys(n).filter(function (k) { return n[k] === max; })) === s.opts[s.a].slice(6);
  },
  'G3-C1-TS': function (s) { var no = ['Monday','Wednesday','Thursday','Friday','Sunday']; return where(s.opts, function (o) { return no.indexOf(o) < 0; }).join() === s.a.join(); },
  'G3-C1-Q02-V': function (s) { return only(where(s.opts, function (o) { return o.length === 4 && /[AEIOU]{2}/.test(o); })) === s.a; },
  'G3-C1-Q09-V': function (s) { return only(NAMES.filter(function (n) { return s.letters.indexOf(n) >= 0; })) === s.word; },
  'G3-C1-Q10-V': function (s) { return only(where(s.opts, function (o) { return !spell(nameOf(o), s.visual.letters); })) === s.a; },
  'G3-C1-Q11-V': function (s) {
    var last = s.visual.items[3], left = +last[0] + 2, sum = left + left + 1;
    var pos = last[3] === 'top' ? 'bot' : 'top';
    return s.opts[s.a] === 'block:' + [left, NAMES[left + 1], pos === 'bot' ? sum : NAMES[sum], pos].join('|');
  },
  'G3-C1-Q01-V2': function (s) { var found = s.opts.filter(function (o) { return s.visual.s.indexOf(NAMES[+o] || 'THIRTY') >= 0; }); return +s.opts[s.a] === Math.max.apply(null, found.map(Number)); },
  'G3-C1-Q03-V2': function (s) { var b = s.visual.items[2]; var word = b[1] ? b[0] : b[2], digit = b[1] ? b[2] : b[0]; return s.opts[s.a] === NAMES[word] + digit; },
  'G3-C1-Q05-V2': function (s) { var n = {}; s.visual.items.forEach(function (x) { n[x] = (n[x] || 0) + 1; }); var max = Math.max.apply(null, Object.keys(n).map(function (k) { return n[k]; })); return only(Object.keys(n).filter(function (k) { return n[k] === max; })) === s.opts[s.a].slice(6); },
  'G3-C1-Q07-V2': function (s) { return s.labels[s.a] === s.labels.slice().sort()[0]; },
  'G3-C1-Q13-V': function (s) { return where(s.opts, function (o) { return NAMES[+o].length === 4; }).join() === s.a.join(); }
};

var seen = {};
App.STATIONS.forEach(function (st) {
  st.screens.forEach(function (s) {
    if (s.qid) { if (seen[s.qid]) { console.log('DUPLICATE', s.qid); fails++; } seen[s.qid] = 1; }
    if (!s.qid || s.type === 'ido') return;
    var f = solvers[s.qid];
    if (!f) { console.log('NO SOLVER', s.qid); fails++; return; }
    try { checked++; if (!f(s)) { console.log('WRONG', s.qid); fails++; } }
    catch (e) { console.log('WRONG', s.qid, e.message); fails++; }
  });
});
console.log(checked + ' puzzles checked, ' + fails + ' problems');
process.exit(fails ? 1 : 0);
