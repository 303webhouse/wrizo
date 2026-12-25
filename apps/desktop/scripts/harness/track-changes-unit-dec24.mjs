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
const EXPECTED = 15;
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
  const one = T.changesOf(was, over);
  ok('T2 typing over a selection shows as one change, what was taken out and what stands there, not word by word', one.length === 1 && one[0].kind === 'changed' && one[0].text === 'waited on the quay' && one[0].now === 'stood by the bollard', one);
  const moved = 'Maren waited on the quay.\nThe tide was low.\nNo boat came.';
  ok('T3 a moved paragraph is taken out there and added here; a whole paragraph cut is one row', J(list(was, moved).map((c) => c[0]).sort()) === J(['added', 'removed']) && J(list(was, 'The tide was low.\nNo boat came.')) === J([['removed', 'Maren waited on the quay.\n']]), [list(was, moved), list(was, 'The tide was low.\nNo boat came.')]);
  const marked = 'The **tide** was low.';
  const cut = T.changesOf(marked, 'The was low.');
  ok('T4 Give Back returns a cut with its marks, at its place; Take Out removes an addition; both leave nothing to show', T.giveBack(marked, 'The was low.', cut[0]) === marked && T.takeOut('The tide was low.', 'The very tide was low.', T.changesOf('The tide was low.', 'The very tide was low.')[0]) === 'The tide was low.' && T.giveBack(was, over, one[0]) === was, [cut, T.giveBack(marked, 'The was low.', cut[0])]);
  const two = over.replace('came.', 'came at all.'), both = T.changesOf(was, two);
  const k1 = T.accept(was, two, both[0]), k2 = T.accept(was, two, both[1]);
  ok('T5 Accept takes one change into the kept copy and leaves the other showing; accepting both leaves none; her words do not move', both.length === 2 && J(list(k1, two)) === J([['added', ' at all']]) && J(list(k2, two)) === J([['changed', 'waited on the quay']]) && list(T.accept(k1, two, T.changesOf(k1, two)[0]), two).length === 0, [list(k1, two), list(k2, two)]);
  // the day alone, and no counter (Fable, Dec 24, 2:40 pm: Nick's yes says "that day's date")
  const on = T.turnOn({ margins: 'normal' }, was, '2026-12-24'), off = T.turnOff(on);
  ok('T6 on keeps her words and the day, nothing finer; off keeps no words and no date', T.readTrack(on)?.words === was && on.track.at === '2026-12-24' && J(Object.keys(on.track).sort()) === J(['at', 'words']) && on.margins === 'normal' && T.readTrack(off) === null && J(off.track) === '{}', [on, off]);
  const mine = { track: { words: was, at: '2026-12-24' } }, theirs = { track: { words: over, at: '2026-12-25' } };
  const carry = (w, o) => T.carryTrack({ pageSettings: w }, { pageSettings: o });
  ok('T7 two devices: the copy of the record that wins keeps its own, whole, on or off; one that never heard of it takes the other\'s, so turning it on is not lost to her typing elsewhere', carry(mine, theirs) === null && carry(theirs, mine) === null && carry(off, theirs) === null && carry({ margins: 'normal' }, mine)?.track?.words === was && carry({ margins: 'normal' }, mine)?.margins === 'normal' && carry({}, {}) === null, [carry(mine, theirs), carry(off, theirs), carry({ margins: 'normal' }, mine)]);
  const now = 'The tide was low.\nMaren waited long on the quay.\nNo boat came at all.';
  const at = now.indexOf('No boat');
  const halves = T.splitTrack(on, now, at);
  ok('T8 a Section split: each half keeps the copy of its own words, so each shows only its own changes', J(list(halves.head.track.words, now.slice(0, at))) === J([['added', 'long ']]) && J(list(halves.tail.track.words, now.slice(at))) === J([['added', ' at all']]), [list(halves.head.track.words, now.slice(0, at)), list(halves.tail.track.words, now.slice(at))]);
  const joined = T.joinTrack(halves.head, now.slice(0, at), {}, now.slice(at));
  ok('T9 joined again (the lower one untracked): the copy is joined with the words, and nothing new shows below', J(list(joined.track.words, now)) === J([['added', 'long ']]) && T.joinTrack({}, 'a', {}, 'b') === null, joined?.track?.words);
  ok('T10 a saved default carries no copy', T.withoutTrack(on).track === undefined && T.withoutTrack(on).margins === 'normal', T.withoutTrack(on));
  const Z = load(path.join(SRC, 'store', 'accountExportFiles.ts'));
  const with1 = Z.buildExportFiles({ everythingMd: 'now', server: null, tracked: [{ name: 'Chapter One', day: '2026-12-24', words: was }] });
  const file = with1.find((x) => x.name === 'Track Changes copies.md'), body = file ? new TextDecoder().decode(file.data) : '';
  ok('T11 Download Everything carries the copy, labelled, and says so in its read-me; with none tracked there is no such file', body.includes('## Chapter One (since 2026-12-24)') && body.includes(was) && new TextDecoder().decode(with1[0].data).includes('Track Changes copies.md') && !Z.buildExportFiles({ everythingMd: 'now', server: null }).some((x) => x.name.startsWith('Track')), body.slice(0, 200));
  // EXPORT's find (Fable, Dec 24, 5:32 pm): a style counted as a change, and a bolded word gave two rows reading '**'. Words are compared without their marks
  const plain = 'The tide was low.\nMaren waited.\n- one rope';
  const styled = ['The **tide** was low.\nMaren waited.\n- one rope', '# The tide was low.\nMaren *waited*.\none rope', 'The tide was low. Maren waited.\n\n- one rope', 'The tide was\nlow.\nMaren waited.\n#. one rope'];
  ok('T12 a style, a list mark, a heading, a paragraph broken or joined is no change', styled.every((s2) => T.changesOf(plain, s2).length === 0 && T.changesOf(s2, plain).length === 0), styled.map((s2) => T.changesOf(plain, s2)));
  const bold = 'The **tide** was low.', gone2 = 'The was low.', back = T.changesOf(bold, gone2), in2 = 'The **tide** turned and was low.';
  const added2 = T.changesOf(bold, in2);
  ok('T13 a marked word taken out comes back with its marks, and one added beside a marked word shows its words alone', back.length === 1 && back[0].kind === 'removed' && T.giveBack(bold, gone2, back[0]) === bold && added2.length === 1 && added2[0].kind === 'added' && added2[0].text.trim() === 'turned and' && T.takeOut(bold, in2, added2[0]) === bold && T.changesOf(T.accept(bold, in2, added2[0]), in2).length === 0, [back, added2]);
  // a change begins at a word (Fable, Dec 24, 7:00 pm: ". The chairs were already on it" should read "The chairs were already on it.")
  // with an earlier word changed on the same line, the last stop was taken as her old one, and the change began ". The chairs"
  const stood = 'Old start. The table stood.', sat = 'New start. The table stood. The chairs were already on it.';
  const came = T.changesOf(stood, sat), went = T.changesOf(sat, stood);
  ok('T14 a change begins at a word, added or taken out, and still gives back exactly', came.length === 2 && came[1].text.trim() === 'The chairs were already on it.' && went.length === 2 && went[1].text.trim() === 'The chairs were already on it.' && T.takeOut(stood, sat, came[1]) === 'New start. The table stood.' && T.giveBack(sat, stood, went[1]) === 'Old start. The table stood. The chairs were already on it.', [came, went]);
  // a long book much changed (the gate Fable set: 50,000 words and 2,000 changes): every change is its own, never the whole Page as one
  const long = Array.from({ length: 3000 }, (_, i) => 'Line ' + i + ' stood here and waited for the tide.').join('\n'), edited = long.replace(/ stood /g, ' sat ');
  const t0 = Date.now(), many = T.changesOf(long, edited), ms = Date.now() - t0;
  ok('T15 three thousand changed lines are three thousand changes, found in under a second and a half', many.length === 3000 && many.every((c) => c.kind === 'changed' && c.text === 'stood' && c.now === 'sat') && ms < 1500, [many.length, ms, many[0]]);
} catch (e) { ok('T0 the modules load', false, String(e.stack || e.message).slice(0, 500)); }
const n = checks.filter(Boolean).length;
console.log(n === checks.length && checks.length === EXPECTED ? `TRACK-CHANGES-UNIT VERIFY: PASS - ${n}/${EXPECTED}` : `TRACK-CHANGES-UNIT VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`);
process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1);
