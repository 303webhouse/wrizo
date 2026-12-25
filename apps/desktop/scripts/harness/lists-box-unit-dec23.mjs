// THE LISTS' BOX (Fable, Dec 22, 10:34 pm: "Two buttons, bullets and numbers, open one box under the row: Bullets (six), Numbers and Letters (six), Levels (three), Start At, Carry On From Above"; picture menus-r2-10). PURE and BROWSERLESS.
// What the box reads and does is the editor's own code: what the caret line's list is (listInfoAt), and three actions through the one onFormat (Start At one up and one down, Carry On). The drawing of the box is read on a hosted browser by lists-box-live-dec23.mjs.
//   B1  the box reads the caret line: a numbered line says its list's kind, start (1 when it says none) and carry, from the list's FIRST line; a bullet says its kind; anything else says nothing
//   B2  Start At goes one up and one down on the list's first line (never below 1; 1 is written as no start), whichever item the caret is in; a plain line or a bullet is left alone
//   B3  Carry On From Above is a switch on the first line (the carry wins over a start, and a start put on a carrying list takes the carry off)
//   B4  the three actions are the numbers tool's (a Page type that hides Numbers hides them) and are real FormatActions
//   B5  the Sliver draws the box where the bullets' control stood: both Text tabs (today's and the typed one) use it, with six bullets, six numbers and letters, three level sets, Start At and a Carry On switch, each press the editor's own onFormat
// Run: node scripts/harness/lists-box-unit-dec23.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const esbuild = createRequire(createRequire(path.join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const J = JSON.stringify;
let n = 0;
const mem = new Map();
globalThis.localStorage ??= { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => void mem.set(k, String(v)), removeItem: (k) => void mem.delete(k), clear: () => mem.clear(), key: () => null, length: 0 };
globalThis.sessionStorage ??= globalThis.localStorage;
const bundle = async (mutate) => {
  const res = await esbuild.build({
    stdin: { contents: "export { listInfoAt } from './store/listKeys'; export { applyFormat } from './store/draftFormat'; export { TOOL_OF_ACTION } from './reorg/pageTypes';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')], loader: { '.woff': 'empty', '.woff2': 'empty', '.css': 'empty', '.png': 'empty', '.svg': 'empty' },
    plugins: [{ name: 'mutate', setup(b) { b.onLoad({ filter: /store[\\/](listKeys|draftFormat)\.ts$/ }, (a) => { const t = lf(fs.readFileSync(a.path, 'utf8')); return { contents: mutate ? mutate(t, path.basename(a.path)) : t, loader: 'ts', resolveDir: path.dirname(a.path) }; }); } }],
  });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
};
const load = async (mutate) => { try { return await bundle(mutate); } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 200) }; } };
const readSrc = (f) => lf(fs.readFileSync(path.join(SRC, f), 'utf8'));

function checks(T) {
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (T.error) { ok('the code loads', false, T.error); return out; }
  const at = (marked) => { const i = marked.indexOf('|'); return [marked.replace('|', ''), i]; };
  const info = (marked) => { const [t, c] = at(marked); return T.listInfoAt(t, c); };
  const act = (marked, action) => { const [t, c] = at(marked); return T.applyFormat(t, c, c, action).text; };

  // B1
  ok('B1: a numbered line says its list\'s kind, start (1 when none) and carry, read from the first line of the list, whichever item the caret is in', J(info('#. a|\n#. b')) === J({ list: 'number', kind: 'decimal-dot', start: 1, carry: false }) && J(info('#I.=5 a\n#I. b|')) === J({ list: 'number', kind: 'upper-roman', start: 5, carry: false }) && J(info('#a.+ x\n#a. y|')) === J({ list: 'number', kind: 'lower-alpha', start: 1, carry: true }) && J(info('\t#.. deep|')) === J({ list: 'number', kind: 'outline', start: 1, carry: false }), [info('#I.=5 a\n#I. b|'), info('#a.+ x\n#a. y|')]);
  ok('B1: a bullet says its kind; a plain line, a heading, an empty line and a typed "1." say nothing', J(info('-_ a|')) === J({ list: 'bullet', kind: 'bullet-dash' }) && J(info('- a|')) === J({ list: 'bullet', kind: 'bullet' }) && info('plain|') === null && info('# Head|') === null && info('|') === null && info('1. typed|') === null, [info('-_ a|'), info('1. typed|')]);
  ok('B1: a list is one list only through its own lines: a paragraph between starts another (the first line of THIS list is read)', J(info('#=5 a\n\nsay\n#.=7 b\n#. c|')) === J({ list: 'number', kind: 'decimal-dot', start: 7, carry: false }) || J(info('#.=5 a\n\nsay\n#.=7 b\n#. c|')) === J({ list: 'number', kind: 'decimal-dot', start: 7, carry: false }), info('#.=5 a\n\nsay\n#.=7 b\n#. c|'));

  // B2
  ok('B2: Start At goes one up on the first line, whichever item the caret is in (1 to 2, 2 to 3)', act('#. a\n#. b|', 'list-start-up') === '#.=2 a\n#. b' && act('#.=2 a|\n#. b', 'list-start-up') === '#.=3 a\n#. b', [act('#. a\n#. b|', 'list-start-up')]);
  ok('B2: ...and one down, never below 1, and 1 is written as no start at all', act('#.=3 a\n#. b|', 'list-start-down') === '#.=2 a\n#. b' && act('#.=2 a|', 'list-start-down') === '#. a' && act('#. a|', 'list-start-down') === '#. a', [act('#.=2 a|', 'list-start-down'), act('#. a|', 'list-start-down')]);
  ok('B2: off a numbered line (plain, a bullet) the three actions change nothing', ['list-start-up', 'list-start-down', 'list-carry'].every((a) => act('plain|', a) === 'plain' && act('- b|', a) === '- b'), '');

  // B3
  ok('B3: Carry On From Above is a switch on the first line: on gives the marker its carry, pressed again takes it off', act('#. a\n#. b|', 'list-carry') === '#.+ a\n#. b' && act('#.+ a|\n#. b', 'list-carry') === '#. a\n#. b', [act('#. a|', 'list-carry'), act('#.+ a|', 'list-carry')]);
  ok('B3: a start put on a carrying list takes the carry off (a carry wins over a start in the marker, so the press says what it does)', act('#.+ a|', 'list-start-up') === '#.=2 a', act('#.+ a|', 'list-start-up'));
  ok('B3: the kind and the level are kept (a lower-alpha list at a level, an outline)', act('\t#a. a|', 'list-carry') === '\t#a.+ a' && act('#.. a|', 'list-start-up') === '#..=2 a', [act('\t#a. a|', 'list-carry'), act('#.. a|', 'list-start-up')]);

  // B4
  const map = T.TOOL_OF_ACTION || {};
  ok('B4: the three actions belong to the numbers tool (a type that hides Numbers hides the box\'s Start At and Carry On)', ['list-start-up', 'list-start-down', 'list-carry'].every((a) => map[a] === 'numbers'), ['list-start-up', 'list-start-down', 'list-carry'].map((a) => map[a]));

  // B5 (static, over the Sliver's own source)
  const sl = readSrc('components/Sliver.tsx');
  const uses = (sl.match(/<ListsBox /g) || []).length;
  // SUPERSEDED (Fable, Dec 23: the typed tab asks for it by name too). The original, verbatim:
  // ok('B5: the Sliver draws the lists\' box in both Text tabs, where the bullets\' control stood (and that control is gone)', uses === 2 && !/<BulletControl/.test(sl) && !/function BulletControl/.test(sl), { uses });
  // PARKED (EXPORT, Dec 25: a fourth Text tab, the Text menu, draws the same box under More Tools). The line as it stood, verbatim:
  // ok('B5: the Sliver draws the lists\' box in all three Text tabs (the old, the new, and POLISH\'s typed one), where the bullets\' control stood (and that control is gone)', uses === 3 && !/<BulletControl/.test(sl) && !/function BulletControl/.test(sl), { uses });
  ok('B5: the Sliver draws the lists\' box in all four Text tabs (the old, the new, POLISH\'s typed one and the Text menu), where the bullets\' control stood (and that control is gone)', uses === 4 && !/<BulletControl/.test(sl) && !/function BulletControl/.test(sl), { uses });
  const picks = (sl.slice(sl.indexOf('const BULLET_PICKS'), sl.indexOf('function ListsBox'))).match(/action: '([a-z-]+)'/g) || [];
  ok('B5: the picks are exactly the six bullets, the six kinds and the three level sets (decimal, upper roman, outline)', J(picks.map((x) => x.slice(9, -1))) === J(['bullet', 'bullet-circle', 'bullet-square', 'bullet-dash', 'bullet-arrow', 'bullet-tick', 'number', 'number-paren', 'number-lower-alpha', 'number-upper-alpha', 'number-lower-roman', 'number-upper-roman', 'number', 'number-upper-roman', 'number-outline']), picks);
  ok('B5: Start At is a stepper through list-start-down / list-start-up, Carry On is a switch through list-carry, each the editor\'s own onFormat and off a numbered line disabled', /onFormat\('list-start-down'\)/.test(sl) && /onFormat\('list-start-up'\)/.test(sl) && /role="switch"/.test(sl) && /onFormat\('list-carry'\)/.test(sl) && (sl.match(/disabled=\{!num\}/g) || []).length === 3, (sl.match(/disabled=\{!num\}/g) || []).length);
  const pe = readSrc('pages/PageEditor.tsx');
  ok('B5: the editor tells the box the caret line\'s list (listInfoAt, kept by value) and passes it with the format actions', /listInfoAt\(plain, offset\)/.test(pe) && /\n\s+listInfo,\n/.test(pe), '');
  return out;
}

const T0 = await load(null);
const real = checks(T0);
const swap = (file, from, to) => (t, base) => { if (base !== file) return t; if (!t.includes(from)) throw new Error('mutant did not land: ' + from.slice(0, 60)); return t.replace(from, to); };
const MUTANTS = [
  ['the box reads the caret line\'s own marker, not the list\'s first line', swap('listKeys.ts', "const mark = (ftok ?? tok).list as NumberMark;", "const mark = tok.list as NumberMark;"), /^B1/],
  ['a start of none is read as 0', swap('listKeys.ts', "start: mark.start ?? 1", "start: mark.start ?? 0"), /^B1/],
  ['a bullet says nothing', swap('listKeys.ts', "if (tok.kind !== 'number') return { list: 'bullet', kind: tok.kind };", "if (tok.kind !== 'number') return null;"), /^B1/],
  ['Start At down can go below 1', swap('draftFormat.ts', "Math.max(1, info.start + (action === 'list-start-up' ? 1 : -1)) === 1 ? null : Math.max(1, info.start + (action === 'list-start-up' ? 1 : -1))", "info.start + (action === 'list-start-up' ? 1 : -1) === 1 ? null : info.start + (action === 'list-start-up' ? 1 : -1)"), /^B2/],
  ['Start At, Carry On off a numbered line write into the text (the box\'s own guard is wrong)', swap('draftFormat.ts', "if (!info || info.list !== 'number') return { text, start, end };", "if (!info || info.list !== 'number') return { text: text + 'x', start, end };"), /^B2/],
  ['Carry On is a one-way switch', swap('draftFormat.ts', "setListStart(text, start, { carry: !info.carry })", "setListStart(text, start, { carry: true })"), /^B3/],
  ['a start put on a carrying list keeps the carry', swap('draftFormat.ts', "), carry: false });", "), carry: info.carry });"), /^B3/],
];
const results = real.map(([name, pass, detail]) => ({ name, pass, detail }));
for (const [what, mutate, want] of MUTANTS) {
  let T;
  try { T = await load(mutate); } catch (e) { T = { error: String(e.message) }; }
  if (T && T.error && /did not land/.test(T.error)) { results.push({ name: `MUTANT did not land: ${what}`, pass: false, detail: T.error }); continue; }
  const red = checks(T).filter(([, pass]) => !pass).map(([name]) => name);
  const hit = red.some((name) => want.test(name));
  results.push({ name: `MUTANT turns ${want.source.slice(1)} red: ${what}`, pass: hit, detail: hit ? '' : `red=${red.length}` });
}
for (const r of results) console.log(`${r.pass ? 'ok  ' : 'FAIL'} ${r.name}${r.pass ? '' : '  ' + J(r.detail).slice(0, 500)}`);
const pass = results.every((r) => r.pass);
console.log(pass ? `\nLISTS-BOX-UNIT-DEC23 VERIFY: PASS (${results.length} checks)` : `\nLISTS-BOX-UNIT-DEC23 VERIFY: FAIL - ${results.filter((r) => !r.pass).length}/${results.length}`);
process.exit(pass ? 0 : 1);
