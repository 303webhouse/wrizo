// TRACK CHANGES GIVES BACK WHAT SHE HAD (Fable, Dec 24, at the L118 join). A break put in a paragraph was read as a change, and Put Back then said its first half twice; two paragraphs made one, and Put Back lost the
// first. Her words are the thing that may never go wrong here, so whatever she did, giving everything back must leave the kept copy's words, and accepting everything must make the copy her words, breaks aside
// (a paragraph broken or joined is no change: store/track.ts). The real module, with three lines of it taken out one at a time to see this turn red. No browser.
//   G1  a paragraph cut in two, or two made one: no change at all
//   G2  the plain things a writer does, one by one: a list's item cut, joined, in, out; the first and the last paragraph out, in, changed; two swapped; all of it another; emptied
//   G3  eight thousand made-up edits (words in, out and over; paragraphs cut, joined, in, out)
//   G4  the last paragraph out: given back exactly, its empty line with it
// Run (from apps/desktop): node scripts/harness/track-give-back-unit-dec24.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url), ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v), EXPECTED = 7;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 900))); };
/** the module as it stands, or with one line of it changed */
function track(change) {
  const cache = new Map();
  const load = (file) => {
    if (cache.has(file)) return cache.get(file).exports;
    let src = fs.readFileSync(file, 'utf8');
    if (change && file.endsWith('track.ts')) { if (src.split(change[0]).length !== 2) throw new Error('the mutant found no line: ' + change[0]); src = src.replace(change[0], change[1]); }
    const m = { exports: {} }; cache.set(file, m);
    new Function('require', 'module', 'exports', ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)((p) => {
      if (!p.startsWith('.')) return require(p);
      const at = path.resolve(path.dirname(file), p);
      return load([`${at}.ts`, `${at}.tsx`, path.join(at, 'index.ts')].find((f) => fs.existsSync(f)));
    }, m, m.exports);
    return m.exports;
  };
  return load(path.join(SRC, 'store', 'track.ts'));
}
const back = (T, was, now) => [...T.changesOf(was, now)].sort((a, b) => b.from - a.from).reduce((s, c) => T.giveBack(was, s, c), now);
const taken = (T, was, now) => [...T.changesOf(was, now)].sort((a, b) => b.keptFrom - a.keptFrom).reduce((s, c) => T.accept(s, now, c), was);
const plain = (s) => s.replace(/^- /gm, '').replace(/\s+/g, ' ').trim();
const right = (T, was, now) => plain(back(T, was, now)) === plain(was) && plain(taken(T, was, now)) === plain(now);

const P = 'The bell waited through the hour and the master counted the hulls twice.', SHORT = 'The tide turned.', LONG = 'The tide turned at noon and nobody saw it.', ITEM = '- one two three four five six seven eight';
const BREAKS = [
  ['The bell waited through the hour. And the master counted.\n', 'The bell waited through the hour.\nAnd the master counted.\n'],
  ['The bell waited through the hour.\nAnd the master counted.\n', 'The bell waited through the hour. And the master counted.\n'],
  ['The bell waited through the hour. And the master counted.', 'The bell waited through the hour.\n\nAnd the master counted.'],
  [`${ITEM}\n- nine ten`, '- one two three four\n- five six seven eight\n- nine ten'],
  ['- one two three four\n- five six seven eight\n- nine ten', `${ITEM}\n- nine ten`],
];
const PLAIN = {
  'an item out of the middle': ['- a one\n- b two\n- c three', '- a one\n- c three'], 'an item in': ['- a one\n- c three', '- a one\n- b two\n- c three'],
  'the last paragraph out': [`${P}\n\n${SHORT}`, P], 'the last paragraph in': [P, `${P}\n\n${SHORT}`], 'the last paragraph changed': [`${P}\n\n${SHORT}`, `${P}\n\nNobody spoke of it at all.`],
  'the first paragraph out': [`${SHORT}\n\n${P}`, P], 'a paragraph cut and a word of it changed': [P, 'The bell waited through the hour,\n\nand the clerk counted the hulls twice.'],
  'a sentence moved to the next paragraph': [`${P} ${LONG}\n\n${SHORT}`, `${P}\n\n${LONG} ${SHORT}`], 'two swapped': [`${LONG}\n\n${P}`, `${P}\n\n${LONG}`], 'all of it another': [P, 'Nothing here is as it was, not one word of it remains to be seen.'], emptied: [P, ''], 'from nothing': ['', P],
};
function madeUp(T) {
  const W = ['tide', 'quay', 'bell', 'hour', 'master', 'ferry', 'café', 'out', 'went', 'The', 'and,', 'stairs.', '"No,"', 'don’t', '**salt**', '_low_ water'];
  let wrong = 0, first = null;
  for (const big of [false, true]) for (let seed = 1; seed <= 4000; seed += 1) {
    let s = seed * 7 + (big ? 1 : 0);
    const R = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }, pick = (l) => l[Math.floor(R() * l.length)];
    const line = () => Array.from({ length: Math.floor(R() * (big ? 16 : 8)) }, () => pick(W)).join(' ');
    const edit = (t) => {
      const k = Math.floor(R() * (t.length + 1)), what = R();
      let a = k, b = k; while (a > 0 && !/\s/.test(t[a - 1])) a -= 1; while (b < t.length && !/\s/.test(t[b])) b += 1;
      if (what < 0.25) return `${t.slice(0, a)}${pick(W)} ${t.slice(a)}`;
      if (what < 0.45) return t.slice(0, a) + t.slice(b + 1);
      if (what < 0.6) return t.slice(0, a) + pick(W) + t.slice(b);
      if (what < 0.75) return a > 0 && t[a - 1] === ' ' ? t.slice(0, a - 1) + pick(['\n', '\n\n']) + t.slice(a) : t;
      if (what < 0.85) { const n = t.indexOf('\n', k); return n < 0 ? t : `${t.slice(0, n)} ${t.slice(n + 1).replace(/^\n/, '')}`; }
      const L = t.split('\n');
      if (what < 0.93) L.splice(Math.floor(R() * L.length), 1); else L.splice(Math.floor(R() * (L.length + 1)), 0, line());
      return L.join('\n');
    };
    const was = Array.from({ length: 1 + Math.floor(R() * (big ? 9 : 4)) }, line).join(R() < 0.3 ? '\n\n' : '\n') + (R() < 0.4 ? '\n' : '');
    let now = was;
    for (let j = 0; j < 1 + Math.floor(R() * 4); j += 1) now = edit(now);
    if (!right(T, was, now)) { wrong += 1; first ??= { was, now, back: back(T, was, now), taken: taken(T, was, now) }; }
  }
  return { wrong, first };
}

try {
  const T = track();
  const broke = BREAKS.filter(([was, now]) => T.changesOf(was, now).length !== 0);
  ok('G1 a paragraph cut in two, or two made one: no change', broke.length === 0, broke.map(([was, now]) => [now, T.changesOf(was, now)]));
  const off = Object.entries(PLAIN).filter(([, [was, now]]) => !right(T, was, now)).map(([k, [was, now]]) => [k, back(T, was, now), taken(T, was, now)]);
  ok('G2 the plain things a writer does: giving back leaves what she had, accepting takes what stands', off.length === 0, off);
  const m = madeUp(T);
  ok('G3 eight thousand made-up edits, the same', m.wrong === 0, m);
  const [had, has] = PLAIN['the last paragraph out'];
  ok('G4 the last paragraph out is given back exactly, its empty line with it', back(T, had, has) === had && taken(T, has, had) === had, [back(T, had, has), taken(T, has, had)]);
  // each of the three lines that keep it so, taken out
  const reds = {
    'M1 (mutant) a line cut in two read as two stretches: G1 turns red': [['for (const h of together(', 'for (const h of ((x: Hunk[], _a: string[], _b: string[]) => x)('], (X) => BREAKS.some(([was, now]) => X.changesOf(was, now).length !== 0)],
    'M2 (mutant) one side takes a whole line where the other holds a part of one: G3 turns red': [['whole = (kw && (nw || betweenLines(N.text, h.b0, h.b1))) || (nw && betweenLines(K.text, h.a0, h.a1));', 'whole = kw || nw;'], (X) => madeUp(X).wrong > 0],
    'M3 (mutant) a stretch put back without the break it stood behind: G4 turns red': [["? own : '');", "? '' : '');"], (X) => back(X, had, has) !== had],
  };
  for (const [name, [change, red]] of Object.entries(reds)) ok(name, red(track(change)));
} catch (e) { ok('G0 the module loads', false, String(e.stack || e.message).slice(0, 700)); }
const n = checks.filter(Boolean).length;
console.log(n === checks.length && checks.length === EXPECTED ? `TRACK-GIVE-BACK-UNIT VERIFY: PASS - ${n}/${EXPECTED}` : `TRACK-GIVE-BACK-UNIT VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`);
process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1);
