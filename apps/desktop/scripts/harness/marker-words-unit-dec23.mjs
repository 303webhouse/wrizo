// A LIST'S MARKER IS NOT ONE OF HER WORDS (Fable, Dec 23, 3:16 am: "bullets, numbers and letters at the head of a line aren't counted, on the page and on the server in one tip, as Word and Google Docs do"). PURE and BROWSERLESS.
//   M1  the page's counter (store/wordCount.ts) does not count a list's marker: the six bullets, the seven numbered kinds with a start or a carry, at any level, inside a quote; an empty item is no word
// SUPERSEDED (PRESETS-B, Dec 26: Fable, 3:11 pm: "Heading marks never count as words: yes, page and server in one tip, M2's line superseded"). As it stood:
//> //   M2  what is NOT a marker is still her words: a typed "1." or "-" (kept as typed), a heading's hashes, a quote's mark, "#tag", "-word", "#.x", a marker in the middle of a line (the counts are what they were)
//   M2  what is NOT a marker is still her words: a typed "1." or "-" (kept as typed), a quote's mark, "#tag", "-word", "#.x", a marker in the middle of a line (the counts are what they were)
//   M6  a heading's hashes are not words (Fable, Dec 26), on the page or the server; hashes with no space after them, and seven of them, are still words
//   M7  a quote's mark and a centered line's mark are not words either (Fable, Dec 26, 4:40 pm), so M2's "a quote's mark" is superseded; nor are a right-aligned line's and a block's (7:13 pm)
//   M3  the server's counter (apps/server/src/wordCount.ts) gives the same number on every one of these lines, and over a few thousand lines made of the pieces a line may lead with (the two cannot drift apart)
//   M4  the old counts are what they were for a page with no list (the footnote and font-mark rules stand: polish10-wordcount holds them)
// Run: node scripts/harness/marker-words-unit-dec23.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const SERVER = path.join(DESKTOP, '..', 'server', 'src');
const esbuild = createRequire(createRequire(path.join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const J = JSON.stringify;
let n = 0;
const mem = new Map();
globalThis.localStorage ??= { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => void mem.set(k, String(v)), removeItem: (k) => void mem.delete(k), clear: () => mem.clear(), key: () => null, length: 0 };
globalThis.sessionStorage ??= globalThis.localStorage;
const bundle = async (mutate) => {
  const res = await esbuild.build({
    stdin: { contents: `export { wordCount as page } from ${J(SRC.replace(/\\/g, '/') + '/store/wordCount')}; export { wordCount as server } from ${J(SERVER.replace(/\\/g, '/') + '/wordCount')};`, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')], loader: { '.css': 'empty' },
    plugins: [{ name: 'mutate', setup(b) { b.onLoad({ filter: /(store[\\/]markRuns|server[\\/]src[\\/]wordCount)\.ts$/ }, (a) => { const t = lf(fs.readFileSync(a.path, 'utf8')); return { contents: mutate ? mutate(t, a.path.includes('server') ? 'server' : 'page') : t, loader: 'ts', resolveDir: path.dirname(a.path) }; }); } }],
  });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
};
const load = async (mutate) => { try { return await bundle(mutate); } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 200) }; } };

// SUPERSEDED (PRESETS-B, Dec 26: Fable, 4:40 pm: a quote's mark is not a word, so the two quoted rows count one fewer). As it stood:
//> const MARKED = [['- one two', 2], ['-+ a', 1], ['-= a b', 2], ['-_ a', 1], ['-} a', 1], ['-% a', 1], ['#. a b', 2], ['#) a', 1], ['#a. a', 1], ['#A.=5 a b', 2], ['#i.+ a', 1], ['#I. a', 1], ['#.. a b c', 3], ['\t\t- deep word', 2], ['\t#. a\n\t\t#a. b c', 3], ['- ', 0], ['#. ', 0], ['- a\n- b\n- c', 3], ['> - quoted bullet', 3], ['> #. one two', 3]];
const MARKED = [['- one two', 2], ['-+ a', 1], ['-= a b', 2], ['-_ a', 1], ['-} a', 1], ['-% a', 1], ['#. a b', 2], ['#) a', 1], ['#a. a', 1], ['#A.=5 a b', 2], ['#i.+ a', 1], ['#I. a', 1], ['#.. a b c', 3], ['\t\t- deep word', 2], ['\t#. a\n\t\t#a. b c', 3], ['- ', 0], ['#. ', 0], ['- a\n- b\n- c', 3], ['> - quoted bullet', 2], ['> #. one two', 2]];
// SUPERSEDED (PRESETS-B, Dec 26: heading marks never count). As it stood, the line below also had: ['## Title here', 3]
// SUPERSEDED (PRESETS-B, Dec 26: Fable, 4:40 pm: a quote's mark and a centered line's mark stop counting, page and server together). As it stood, NOT also had: ['> a quote here', 4]
const NOT = [['1. one', 2], ['\\- not a bullet', 4], ['#tag word', 2], ['-word more', 2], ['#.x a', 2], ['say - this', 3], ['say #. this', 3], ['plain words only here', 4], ['', 0], ['---', 1]];
// SUPERSEDED (PRESETS-B, Dec 26: Fable, 7:13 pm: a right-aligned line's mark and a block's stop counting too). As it stood:
//> const QUOTES = [['> a quote here', 3], ['>< centered line', 2], ['\t> a b', 2], ['>< # A Head', 2], ['> - a', 1], ['> ', 0], ['>< ', 0], ['say > this', 3], ['>no space', 2]];
const QUOTES = [['> a quote here', 3], ['>< centered line', 2], ['\t> a b', 2], ['>< # A Head', 2], ['> - a', 1], ['> ', 0], ['>< ', 0], ['say > this', 3], ['>no space', 2], ['>> to the right', 3], ['>| a block', 2], ['>| >| two levels', 2], ['>> ', 0], ['say >> this', 3], ['>|no space', 2]];
const HEADS = [['# It began on a Tuesday', 5], ['## Title here', 2], ['###### a b c', 3], ['# ', 0], ['## Methods\nIt began on a Tuesday', 6], ['####### seven hashes', 3], ['#tag word', 2], ['say # this', 3]];

function checks(T) {
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (T.error) { ok('the code loads', false, T.error); return out; }
  const bad = (cases, who) => cases.filter(([t, want]) => T[who](t) !== want).map(([t, want]) => [t, want, T[who](t)]);
  ok('M1: the page does not count a list\'s marker (six bullets, the numbered kinds with a start or a carry, any level, inside a quote; an empty item is none)', bad(MARKED, 'page').length === 0, bad(MARKED, 'page'));
  // SUPERSEDED (PRESETS-B, Dec 26: heading marks never count). As it stood:
  //> ok('M2: what is not a marker is still her words (a typed "1.", a heading\'s hashes, a quote\'s mark, "#tag", "-word", "#.x", a marker mid-line)', bad(NOT, 'page').length === 0, bad(NOT, 'page'));
  ok('M2: what is not a marker is still her words (a typed "1.", "#tag", "-word", "#.x", a marker mid-line)', bad(NOT, 'page').length === 0, bad(NOT, 'page'));
  // SUPERSEDED (PRESETS-B, Dec 26: Fable, 4:40 pm: a quote's mark and a centered line's mark stop counting, page and server together). As it stood:
  //> ok('M2: what is not a marker is still her words (a typed "1.", a quote\'s mark, "#tag", "-word", "#.x", a marker mid-line)', bad(NOT, 'page').length === 0, bad(NOT, 'page'));
  const quoted = [...bad(QUOTES, 'page').map((x) => ['page', ...x]), ...bad(QUOTES, 'server').map((x) => ['server', ...x])];
  // SUPERSEDED (PRESETS-B, Dec 26: Fable, 7:13 pm: a right-aligned line's mark and a block's stop counting too). As it stood:
  //> ok('M7: a quote\'s mark and a centered line\'s mark are not words, on the page or on the server (mid-line, or with no space, they still are)', quoted.length === 0, quoted);
  ok('M7: the marks of a quote, a centered or right-aligned line and a block are not words, on the page or on the server (mid-line, or with no space, they still are)', quoted.length === 0, quoted);
  const heads = [...bad(HEADS, 'page').map((x) => ['page', ...x]), ...bad(HEADS, 'server').map((x) => ['server', ...x])];
  ok('M6: a heading\'s hashes are not words, on the page or on the server (hashes with no space after them, and seven of them, still are)', heads.length === 0, heads);
  const diff = [...MARKED, ...NOT].filter(([t]) => T.page(t) !== T.server(t)).map(([t]) => [t, T.page(t), T.server(t)]);
  ok('M3: the server counts every one of these lines as the page does', diff.length === 0, diff);
  // a few thousand lines of the pieces a line may lead with
  let seed = 7;
  const rnd = (k) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % k; };
  const LEAD = ['', '\t', '\t\t', '> ', '>< ', '>> ', '>| ', '- ', '-+ ', '-= ', '-_ ', '-} ', '-% ', '-', '#. ', '#) ', '#a. ', '#A. ', '#i. ', '#I. ', '#.. ', '#.=5 ', '#a.=12 ', '#I.+ ', '#.', '#a.x ', '## ', '# ', '#tag ', '1. ', '\\- ', '- - ', '#. #. ', '> - ', '- > '];
  const BODY = ['', 'word', 'two words', 'a b c', '- inside', '#. inside', '[^1]', 'x]{.font-lora .size-14} y'];
  const lines = Array.from({ length: 3000 }, () => LEAD[rnd(LEAD.length)] + LEAD[rnd(LEAD.length)] + BODY[rnd(BODY.length)]);
  const drift = [];
  for (let i = 0; i < lines.length && drift.length < 5; i += 3) { const t = lines.slice(i, i + 3).join('\n'); if (T.page(t) !== T.server(t)) drift.push([t, T.page(t), T.server(t)]); }
  ok('M3: over three thousand lines made of every lead a line may begin with, the server and the page never differ', drift.length === 0, drift);
  ok('M4: a page with no list is counted as it was (and a marker is not "one of her words" only at a line\'s head)', T.page('one two three\nfour - five # six') === 8 && T.server('one two three\nfour - five # six') === 8, [T.page('one two three\nfour - five # six')]);
  return out;
}

const T0 = await load(null);
const real = checks(T0);
const swap = (who, from, to) => (t, base) => { if (base !== who) return t; if (!t.includes(from)) throw new Error('mutant did not land: ' + from.slice(0, 60)); return t.replace(from, to); };
const MUTANTS = [
  ['the page counts the markers again', swap('page', "if (t.kind === 'number' || t.kind.startsWith('bullet')) {", "if (false) {"), /^M1|^M3/],
  ['the page takes the numbers out and leaves the bullets', swap('page', "if (t.kind === 'number' || t.kind.startsWith('bullet')) {", "if (t.kind === 'number') {"), /^M1|^M3/],
  // SUPERSEDED (PRESETS-B, Dec 26: Fable, 4:40 pm: a quote's mark and a centered line's mark stop counting, page and server together). As it stood:
  //> ['the page takes the quote\'s mark out too', swap('page', "if (t.kind === 'number' || t.kind.startsWith('bullet')) {", "if (t.kind !== 'tab') {"), /^M2|^M3/],
  ['the page counts a quote\'s mark again', swap('page', "t.kind === 'quote'", "false"), /^M7|^M3/],
  ['the page counts a centered line\'s mark again', swap('page', "t.kind === 'align-center'", "false"), /^M7|^M3/],
  ['the page counts a right-aligned line\'s mark again', swap('page', "t.kind === 'align-right'", "false"), /^M7|^M3/],
  ['the page counts a block\'s mark again', swap('page', "t.kind === 'block'", "false"), /^M7|^M3/],
  ['the page counts a heading\'s hashes again', swap('page', "t.kind === 'heading'", "false"), /^M6|^M3/],
  ['the server counts a heading\'s hashes again', swap('server', "if (h) { out += line.slice(at, i);", "if (false) { out += line.slice(at, i);"), /^M6|^M3/],
  // SUPERSEDED (PRESETS-B, Dec 26: Fable, 4:40 pm: a quote's mark and a centered line's mark stop counting, page and server together). As it stood:
  //> ['the server counts the markers again', swap('server', "if (m[0][0] === '-' || m[0][0] === '#') {", "if (false) {"), /^M3/],
  ['the server counts the markers again', swap('server', "m[0][0] === '-' || m[0][0] === '#'", "false"), /^M3/],
  // SUPERSEDED (PRESETS-B, Dec 26: Fable, 4:40 pm: a quote's mark and a centered line's mark stop counting, page and server together). As it stood:
  //> ['the server takes the quote\'s mark out too', swap('server', "if (m[0][0] === '-' || m[0][0] === '#') {", "if (m[0][0] !== '\\t') {"), /^M3/],
  ['the server counts a quote\'s mark again', swap('server', "m[0] === '> '", "false"), /^M7|^M3/],
  ['the server counts a centered line\'s mark again', swap('server', "m[0] === '>< '", "false"), /^M7|^M3/],
  ['the server counts a right-aligned line\'s mark again', swap('server', "m[0] === '>> '", "false"), /^M7|^M3/],
  ['the server counts a block\'s mark again', swap('server', "m[0] === '>| '", "false"), /^M7|^M3/],
  ['the server does not know the tick bullet', swap('server', "|-% |", "|"), /^M3/],
  ['the server reads a marker with no space after it', swap('server', "(?:=\\d{1,6}|\\+)? /y", "(?:=\\d{1,6}|\\+)? ?/y"), /^M3/],
];
const results = real.map(([name, pass, detail]) => ({ name, pass, detail }));
for (const [what, mutate, want] of MUTANTS) {
  let T;
  try { T = await load(mutate); } catch (e) { T = { error: String(e.message) }; }
  if (T && T.error && /did not land/.test(T.error)) { results.push({ name: `MUTANT did not land: ${what}`, pass: false, detail: T.error }); continue; }
  const red = checks(T).filter(([, pass]) => !pass).map(([name]) => name);
  const hit = red.some((name) => want.test(name));
  results.push({ name: `MUTANT turns ${want.source.slice(1)} red: ${what}`, pass: hit, detail: hit ? '' : `red=${red.length}: ${red.join(' | ').slice(0, 160)}` });
}
for (const r of results) console.log(`${r.pass ? 'ok  ' : 'FAIL'} ${r.name}${r.pass ? '' : '  ' + String(J(r.detail)).slice(0, 500)}`);
const pass = results.every((r) => r.pass);
console.log(pass ? `\nMARKER-WORDS-UNIT-DEC23 VERIFY: PASS (${results.length} checks)` : `\nMARKER-WORDS-UNIT-DEC23 VERIFY: FAIL - ${results.filter((r) => !r.pass).length}/${results.length}`);
process.exit(pass ? 0 : 1);
