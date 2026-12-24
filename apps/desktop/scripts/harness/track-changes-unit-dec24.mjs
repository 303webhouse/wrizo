// TRACK CHANGES, STEP 1 (TRUST; Nick's yes, Dec 24, 1:54 pm: a copy of that Page's words as they stood when she turned it on or last pressed Accept, and that day's date; the plan: reports/
// TRUST-track-changes-plan-dec24.md). The words stay the words: a kept copy is compared with them, so nothing watches her keys. Accept, Give Back and Take Out; two devices; a Section's split and join; a
// saved default and Download Everything. The real modules. No browser. Run (from apps/desktop): node scripts/harness/track-changes-unit-dec24.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const EXPECTED = 10;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 700))); };
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} }; cache.set(file, m);
  new Function('require', 'module', 'exports', out)((p) => {
    if (!p.startsWith('.')) return require(p);
    const at = path.resolve(path.dirname(file), p);
    return load([`${at}.ts`, `${at}.tsx`, path.join(at, 'index.ts')].find((f) => fs.existsSync(f)));
  }, m, m.exports);
  return m.exports;
}
try {
  const T = load(path.join(SRC, 'store', 'track.ts'));
  const list = (kept, now) => T.changesOf(kept, now).map((c) => [c.kind, c.text]);
  const was = 'The tide was low.\nMaren waited on the quay.\nNo boat came.';
  ok('T1 typing on is one addition; cutting what she has just added leaves nothing', J(list(was, was + ' Not one, all night.')) === J([['added', ' Not one, all night.']]) && list(was, was).length === 0, list(was, was + ' Not one, all night.'));
  const over = 'The tide was low.\nMaren stood by the bollard.\nNo boat came.';
  ok('T2 typing over a selection shows once: taken out and added at the same place, not word by word', J(list(was, over)) === J([['removed', 'waited on the quay'], ['added', 'stood by the bollard']]), list(was, over));
  const moved = 'Maren waited on the quay.\nThe tide was low.\nNo boat came.';
  ok('T3 a moved paragraph is taken out there and added here; a whole paragraph cut is one row', J(list(was, moved).map((c) => c[0]).sort()) === J(['added', 'removed']) && J(list(was, 'The tide was low.\nNo boat came.')) === J([['removed', 'Maren waited on the quay.\n']]), [list(was, moved), list(was, 'The tide was low.\nNo boat came.')]);
  const marked = 'The **tide** was low.';
  const cut = T.changesOf(marked, 'The was low.');
  ok('T4 Give Back returns a cut with its marks, at its place; Take Out removes an addition; both leave nothing to show', T.giveBack('The was low.', cut.find((c) => c.kind === 'removed')) === marked && T.takeOut('The very tide was low.', T.changesOf('The tide was low.', 'The very tide was low.')[0]) === 'The tide was low.', [cut, T.giveBack('The was low.', cut[0])]);
  const both = T.changesOf(was, over), gone = both.find((c) => c.kind === 'removed'), came = both.find((c) => c.kind === 'added');
  const k1 = T.accept(was, over, gone), k2 = T.accept(was, over, came);
  ok('T5 Accept takes one change into the kept copy and leaves the other showing; accepting both leaves none; her words do not move', J(list(k1, over)) === J([['added', 'stood by the bollard']]) && J(list(k2, over)) === J([['removed', 'waited on the quay']]) && list(T.accept(k1, over, T.changesOf(k1, over)[0]), over).length === 0, [list(k1, over), list(k2, over)]);
  const on = T.turnOn({ margins: 'normal' }, was, '2026-12-24T10:00:00.000Z'), off = T.turnOff(on, '2026-12-24T11:00:00.000Z');
  ok('T6 on keeps the words and the date; off keeps no words, only that she turned it off', T.readTrack(on)?.words === was && on.margins === 'normal' && T.readTrack(off) === null && !J(off).includes('quay') && typeof off.track?.at === 'string', [on, off]);
  const older = { track: { words: was, at: '2026-12-24T10:00:00.000Z' } }, newer = { track: { words: over, at: '2026-12-24T12:00:00.000Z' } }, shut = { track: { at: '2026-12-24T13:00:00.000Z' } };
  const carried = (w, o) => { const r = T.carryTrack({ pageSettings: w }, { pageSettings: o }) ?? w; return r.track ?? null; };
  ok('T7 two devices: the newer press wins either way round, and turning it off is not undone by an older copy', carried(older, newer)?.words === over && carried(newer, older)?.words === over && carried(shut, newer)?.words === undefined && carried(newer, shut)?.words === undefined && T.carryTrack({ pageSettings: newer }, { pageSettings: older }) === null, [carried(older, newer), carried(shut, newer)]);
  const now = 'The tide was low.\nMaren waited long on the quay.\nNo boat came at all.';
  const at = now.indexOf('No boat');
  const halves = T.splitTrack(on, now, at);
  ok('T8 a Section split: each half keeps the copy of its own words, so each shows only its own changes', J(list(halves.head.track.words, now.slice(0, at))) === J([['added', 'long ']]) && J(list(halves.tail.track.words, now.slice(at))) === J([['added', ' at all']]), [list(halves.head.track.words, now.slice(0, at)), list(halves.tail.track.words, now.slice(at))]);
  const joined = T.joinTrack(halves.head, now.slice(0, at), {}, now.slice(at), '');
  ok('T9 joined again (the lower one untracked): the copy is joined with the words, and nothing new shows below', J(list(joined.track.words, now)) === J([['added', 'long ']]) && T.joinTrack({}, 'a', {}, 'b', '') === null, joined?.track?.words);
  ok('T10 a saved default carries no copy', T.withoutTrack(on).track === undefined && T.withoutTrack(on).margins === 'normal', T.withoutTrack(on));
} catch (e) { ok('T0 the modules load', false, String(e.stack || e.message).slice(0, 500)); }
const n = checks.filter(Boolean).length;
console.log(n === checks.length && checks.length === EXPECTED ? `TRACK-CHANGES-UNIT VERIFY: PASS - ${n}/${EXPECTED}` : `TRACK-CHANGES-UNIT VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`);
process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1);
