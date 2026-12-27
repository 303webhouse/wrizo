// THE ENGINE UNDER MARKS, BROWSERLESS (Fable, Dec 22, 1:35 pm: "Next, no screen: the engine under M-1. store/marks.ts, pure, red first."). The real store/marks.ts is transpiled and run; it imports nothing. Plan: docs/plans/marks-and-figures-dec22.md, section 1.
// A mark is `{ id, q, pre, post, c, note?, at }` kept BESIDE the words (pageSettings.marks): q the marked words, pre/post up to 24 characters either side, c one of three colours. A DELETE is a stamp (`gone`), as a swatch's is.
//   K  CARRY      from the old words, the new words and the places: an edit inside a mark keeps it; typing right after one does not grow it (nor right before it); a cut takes a bare highlight and leaves a remark in the list (placed nowhere, saying so)
//   F  FIND       for changes this tab did not see: by the words and their two sides; the last place is a hint, so a line that stands twice finds the nearer; found nowhere = it stays in the list and says so
//   J  JOIN       by id across two devices, last night's swatch cases (a to f) and then WITH THE WORDS MERGED by the app's own textMerge: every live mark is found in the merged words, both ways round the same
//   S  SPLIT      split, join and move of Sections carry the marks whose words went (a mark across the cut becomes two, deterministic ids)
//   U  UNDO       what a cut took comes back with the words: the bare highlight too
//   P  SPEED      200 marks on 50,000 words: a typed letter costs under a millisecond, and the module has no way into a key (no imports, no document or window); NOTHING WRITES A MARK until its screens exist (no other file reads the module)
//   X  THE SIX THAT BROKE IT (Fable, Dec 22, 1:52 pm; her cases are F:\\wrizo-work\\fable-orders\\marks-cases-dec22.mjs): X1 a place counts only when it fits; X2 the tie takes the words that stand in the joined words; X3 a swap told as a swap moves the mark; X4 a long highlight keeps its two ends and its length;
//             X5 a delete keeps its id and its time and goes after 180 days; X6 a field the copy does not know is carried; X7 a hint never causes a save by itself
//   R  READ       a stored list read safely, the cap (200 live; a delete does not count), a note at 500, three colours
// Run: node scripts/harness/marks-engine-dec22.mjs   (from apps/desktop; browserless: needs no box turn)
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
const FILE = path.join(SRC, 'store', 'marks.ts');
const REAL = fs.existsSync(FILE) ? lf(fs.readFileSync(FILE, 'utf8')) : null;
let n = 0;

async function bundle(contents, plugin) {
  const res = await esbuild.build({ stdin: { contents, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')], plugins: plugin ? [plugin] : [] });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
}
const loadMarks = async (src) => {
  if (src === null) return { error: 'store/marks.ts is not there' };
  try {
    return await bundle("export * from './store/marks';", { name: 'src', setup(b) { b.onLoad({ filter: /store[\\/]marks\.ts$/ }, () => ({ contents: src, loader: 'ts' })); } });
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 140) }; }
};
const { mergeText } = await bundle("export { mergeText } from './store/textMerge';");

const T = (k) => `2026-12-22T10:00:${String(k).padStart(2, '0')}.000Z`;
const BASE = 'The quick brown fox jumps over the lazy dog.';
const at = (t, s) => { const i = t.indexOf(s); if (i < 0) throw new Error('no ' + s); return [i, i + s.length]; };

async function checks(src) {
  const M = await loadMarks(src);
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (M.error) { ok('K: the module loads (store/marks.ts, imports nothing)', false, M.error); return out; }
  const mk = (text, s, id = 'm1', c = 1, t = 1, note) => M.makeMark(text, at(text, s)[0], at(text, s)[1], c, id, T(t), note);
  const state = (text, ...marks) => { const placed = M.locate(text, marks); return { marks, placed }; };
  const span = (r, id) => r.placed[id] ?? null;
  const q = (r, id) => r.marks.find((m) => m.id === id)?.q;

  // K  CARRY
  const t0 = BASE, m0 = mk(t0, 'brown fox'), s0 = state(t0, m0);
  const edit = (text, from, removed, added, st = s0, ...more) => M.afterEdit(text, text.slice(0, from) + added + text.slice(from + removed), st.marks, st.placed, T(9), { start: from, removed, added });
  const i0 = at(t0, 'brown fox')[0], e0 = at(t0, 'brown fox')[1];
  let r = edit(t0, i0 + 6, 0, 'furry ');
  ok('K1: an edit INSIDE a mark keeps it (words typed in the middle are in it now)', J(span(r, 'm1')) === J({ start: i0, end: e0 + 6 }) && q(r, 'm1') === 'brown furry fox', [span(r, 'm1'), q(r, 'm1')]);
  r = edit(t0, e0, 0, '!!');
  ok('K2: typing right AFTER a mark does not grow it', J(span(r, 'm1')) === J({ start: i0, end: e0 }) && q(r, 'm1') === 'brown fox', span(r, 'm1'));
  r = edit(t0, i0, 0, 'big ');
  ok('K3: typing right BEFORE a mark does not grow it (it moves over)', J(span(r, 'm1')) === J({ start: i0 + 4, end: e0 + 4 }) && q(r, 'm1') === 'brown fox', span(r, 'm1'));
  r = edit(t0, 0, 0, 'Oh. ');
  ok('K4: an edit before the mark moves it by the length; a cut before moves it back', J(span(r, 'm1')) === J({ start: i0 + 4, end: e0 + 4 }) && J(span(edit(t0, 0, 4, ''), 'm1')) === J({ start: i0 - 4, end: e0 - 4 }));
  r = edit(t0, i0 + 2, 3, '');
  ok('K5: a cut inside a mark shrinks it, and it stays', J(span(r, 'm1')) === J({ start: i0, end: e0 - 3 }) && q(r, 'm1') === 'br fox' && r.cut.length === 0, [span(r, 'm1'), q(r, 'm1')]);
  r = edit(t0, i0, e0 - i0, '');
  ok('K6: a cut of all its words takes a BARE highlight: it is handed back as cut, and in the list it is a delete stamp (so another device that still has it lets it go)', r.marks.length === 1 && r.marks[0].id === 'm1' && r.marks[0].gone === true && r.marks[0].at === T(9) && r.cut.length === 1 && r.cut[0].id === 'm1' && !r.cut[0].gone && span(r, 'm1') === null, r);
  const rem = mk(t0, 'brown fox', 'm1', 2, 1, 'check this');
  r = edit(t0, i0, e0 - i0, '', state(t0, rem));
  ok('K7: a cut of all its words LEAVES A REMARK in the list: placed nowhere ("its words changed"), her note and colour kept, nothing cut', r.marks.length === 1 && r.marks[0].note === 'check this' && r.marks[0].c === 2 && span(r, 'm1') === null && r.cut.length === 0, r);
  r = edit(t0, i0 - 3, 6, '');
  ok('K8: a cut over the left edge trims it (what is left of its words stays marked)', J(span(r, 'm1')) === J({ start: i0 - 3, end: e0 - 6 }) && q(r, 'm1') === 'wn fox', [span(r, 'm1'), q(r, 'm1')]);
  r = edit(t0, e0 - 3, 6, '');
  ok('K9: a cut over the right edge trims it', q(r, 'm1') === 'brown ' && J(span(r, 'm1')) === J({ start: i0, end: e0 - 3 }), [span(r, 'm1'), q(r, 'm1')]);
  r = edit(t0, i0, e0 - i0, 'a cat');
  ok('K10: typing over ALL of a mark\'s words is a cut (the words are not hers any more)', r.cut.length === 1 && r.marks[0].gone === true, r);
  const two = [mk(t0, 'quick', 'a', 1, 1), mk(t0, 'lazy dog', 'b', 3, 2)];
  r = edit(t0, at(t0, 'brown')[0], 5, 'red', state(t0, ...two));
  ok('K11: marks either side of an edit: the one before stays, the one after moves, both read their words again', q(r, 'a') === 'quick' && q(r, 'b') === 'lazy dog' && span(r, 'b').start === at(t0, 'lazy dog')[0] - 2, [span(r, 'a'), span(r, 'b')]);
  const same = M.afterEdit(t0, t0, s0.marks, s0.placed, T(9), { start: 3, removed: 0, added: '' });
  ok('K12: no change of the words changes nothing (the same list back, `at` not touched)', same.marks[0].at === T(1) && J(same.marks) === J(s0.marks) && same.cut.length === 0, same.marks);
  r = M.afterEdit(t0, t0.slice(0, i0 + 6) + 'furry ' + t0.slice(i0 + 6), s0.marks, s0.placed, T(9));
  ok('K13: with no edit told (a paste, an unseen change that is one stretch) the stretch is found by the words themselves, and the same answer', J(span(r, 'm1')) === J({ start: i0, end: e0 + 6 }) && q(r, 'm1') === 'brown furry fox', [span(r, 'm1'), q(r, 'm1')]);
  ok('K14: a change of the words refreshes the mark\'s own anchors (words and two sides) and never touches its stamp or colour (those are her acts)', (() => { const e = edit(t0, 0, 0, 'Oh. ').marks[0]; return e.at === T(1) && e.c === 1 && e.pre === 'Oh. The quick ' && e.post === ' jumps over the lazy dog.'.slice(0, 24); })(), edit(t0, 0, 0, 'Oh. ').marks[0]);

  // F  FIND
  const t1 = 'Intro line.\n' + BASE + '\nOutro.';
  const f1 = M.locate(t1, [m0]);
  ok('F1: found by the words and their two sides when the Page changed under it (a line put above)', J(f1.m1) === J({ start: at(t1, 'brown fox')[0], end: at(t1, 'brown fox')[1] }), f1);
  const t2 = 'A cat sat on the mat.\nIn the end, a cat sat on the mat.\nZ';
  const dupe = M.makeMark(t2, 2, 5, 1, 'd', T(1)), idx2 = t2.lastIndexOf('cat');
  const hintA = M.locate(t2, [{ ...dupe, pre: '', post: ' sat on the mat.', h: 4 }]), hintB = M.locate(t2, [{ ...dupe, pre: '', post: ' sat on the mat.', h: idx2 - 2 }]);
  ok('F2: a line that stands twice: the last place is a hint, so the NEARER one is found (both ways)', hintA.d?.start === 2 && hintB.d?.start === idx2 && idx2 > 20, [hintA, hintB, idx2]);
  const lost = M.locate('Nothing like it here.', [m0]);
  ok('F3: found nowhere: placed nowhere (null), and the mark is still in the list, unchanged, for the list to say so', lost.m1 === null && (() => { const x = M.afterEdit(BASE, 'Nothing like it here.', [rem], { m1: { start: i0, end: e0 } }, T(9)); return x.marks.length === 1 && x.marks[0].q === 'brown fox' && x.marks[0].note === 'check this' && x.placed.m1 === null; })(), lost);
  const t3 = 'Stranger text now: a brown fox, truly.';
  ok('F4: the words with their sides changed (a few characters fit, not eight): NOT found, even where they are the only place: it says its words changed (Fable 1:52 pm, 1)', M.locate(t3, [m0]).m1 === null, M.locate(t3, [m0]));
  const t4 = 'brown fox and brown fox again.';
  const amb = M.locate(t4, [{ ...m0, pre: 'zzz', post: 'zzz' }]);
  ok('F5: the words in two places and neither side matches: not guessed (placed nowhere)', amb.m1 === null, amb);
  ok('F6: found again once its words are back (Undo past a restart): the same mark, the same id, found where the words are', M.locate(BASE, [m0]).m1?.start === i0 && M.locate('x' + BASE, [m0]).m1?.start === i0 + 1);

  // J  JOIN
  const base = [mk(t0, 'quick', 'x', 1, 1), mk(t0, 'brown fox', 'y', 2, 1)];
  const dev1 = [...base, mk(t0, 'lazy dog', 'd1', 3, 2)], dev2 = [...base, mk(t0, 'jumps', 'd2', 1, 2)];
  const ids = (l) => l.map((m) => m.id).sort();
  ok('J(a): two devices each make one mark offline: BOTH survive', J(ids(M.mergeMarks(dev1, dev2))) === J(['d1', 'd2', 'x', 'y']), M.mergeMarks(dev1, dev2));
  const deleted = base.map((m) => (m.id === 'x' ? { ...m, gone: true, at: T(5) } : m));
  ok('J(b): a newer delete on one device is not undone by the other, either way round', M.mergeMarks(deleted, base).find((m) => m.id === 'x').gone === true && M.mergeMarks(base, deleted).find((m) => m.id === 'x').gone === true);
  const remade = base.map((m) => (m.id === 'x' ? { ...m, at: T(8) } : m));
  ok('J(c): a newer stamp wins over an older delete (the mark is hers again)', !M.mergeMarks(deleted, remade).find((m) => m.id === 'x').gone && !M.mergeMarks(remade, deleted).find((m) => m.id === 'x').gone);
  const tieD = base.map((m) => (m.id === 'x' ? { ...m, gone: true, at: T(6) } : m)), tieL = base.map((m) => (m.id === 'x' ? { ...m, at: T(6) } : m));
  ok('J(d): a tie in time goes to the delete, whichever way round', M.mergeMarks(tieD, tieL).find((m) => m.id === 'x').gone === true && M.mergeMarks(tieL, tieD).find((m) => m.id === 'x').gone === true);
  const ab = M.mergeMarks(dev1, dev2), ba = M.mergeMarks(dev2, dev1);
  ok('J(e): the same set whichever way round, and J(f) merging a list with itself changes nothing', J(ids(ab)) === J(ids(ba)) && J(M.mergeMarks(dev1, dev1)) === J(dev1) && M.mergeMarks([], []).length === 0 && J(M.mergeMarks(dev1, [])) === J(dev1));
  // the words merged too: device 1 puts a line above and recolours 'y'; device 2 makes 'd2', deletes 'x', and changes the last line
  const wBase = 'Title line.\n' + BASE + '\nLast line here.';
  const wMarks = [mk(wBase, 'quick', 'x', 1, 1), mk(wBase, 'brown fox', 'y', 2, 1), mk(wBase, 'Last line', 'z', 3, 1)];
  const w1 = 'A new first line.\n' + wBase, w2 = wBase.replace('Last line here.', 'Last line here, changed.');
  const merged = mergeText(wBase, w1, w2);
  const mt = merged.text ?? merged.merged ?? merged;
  const d1 = wMarks.map((m) => (m.id === 'y' ? { ...m, c: 3, at: T(4) } : m)), d2 = [...wMarks.map((m) => (m.id === 'x' ? { ...m, gone: true, at: T(5) } : m)), M.makeMark(wBase, at(wBase, 'jumps')[0], at(wBase, 'jumps')[1], 2, 'n', T(6))];
  const jm = M.mergeMarks(d1, d2), jm2 = M.mergeMarks(d2, d1), pl = M.locate(mt, jm), pl2 = M.locate(mt, jm2);
  const live = jm.filter((m) => !m.gone);
  ok('J(g): with the WORDS merged by the app\'s own textMerge (a line above, a change below): every live mark is found where its words are, the recolour kept, the delete kept, the new one kept; the same both ways round',
    typeof mt === 'string' && mt.startsWith('A new first line.') && J(live.map((m) => m.id).sort()) === J(['n', 'y', 'z']) && live.every((m) => pl[m.id] && mt.slice(pl[m.id].start, pl[m.id].end) === m.q) && jm.find((m) => m.id === 'y').c === 3 && jm.find((m) => m.id === 'x').gone === true && J(pl) === J(pl2), { mt: typeof mt === 'string' ? mt.slice(0, 40) : mt, pl });

  // S  SPLIT, JOIN, MOVE
  const sText = 'First para has a mark here.\nSecond para has another one.\nThird.';
  const sm = [mk(sText, 'a mark', 'p', 1, 1), mk(sText, 'another one', 'q2', 2, 1, 'note')];
  const sp = state(sText, ...sm), cutAt = sText.indexOf('\n') + 1;
  const sr = M.splitMarks(sText, sm, sp.placed, cutAt);
  ok('S1: split a Section at a line: the marks whose words went go with them, each side reads its own words from its own start', sr.left.length === 1 && sr.right.length === 1 && sr.left[0].id === 'p' && sr.right[0].id === 'q2' && sr.right[0].note === 'note' && M.locate(sText.slice(cutAt), sr.right).q2?.start === at(sText.slice(cutAt), 'another one')[0] && M.locate(sText.slice(0, cutAt), sr.left).p?.start === at(sText, 'a mark')[0], sr);
  const across = M.makeMark(sText, at(sText, 'here.\nSecond')[0], at(sText, 'here.\nSecond')[1], 3, 'w', T(1));
  const sa = M.splitMarks(sText, [across], M.locate(sText, [across]), cutAt);
  ok('S2: a mark ACROSS the cut becomes two, one each side, the first keeps the id and the second\'s id is made from it (the same on every device), and both keep colour and note', sa.left.length === 1 && sa.right.length === 1 && sa.left[0].id === 'w' && sa.right[0].id !== 'w' && sa.right[0].id.startsWith('w') && sa.left[0].c === 3 && sa.right[0].c === 3 && sa.left[0].q === 'here.\n' && sa.right[0].q === 'Second', sa);
  const sa2 = M.splitMarks(sText, [across], M.locate(sText, [across]), cutAt);
  ok('S3: and it is the same on a second run (ids made, not drawn)', J(sa) === J(sa2));
  const jn = M.joinMarks(sText.slice(0, cutAt), sr.left, sr.right, '');
  const jt = sText, jp = M.locate(jt, jn);
  ok('S4: join them again: every mark is found where its words are in the joined words, nothing lost, ids kept', jn.length === 2 && jn.every((m) => jp[m.id] && jt.slice(jp[m.id].start, jp[m.id].end) === m.q), [jn, jp]);
  const clash = M.joinMarks('Left words.\n', [M.makeMark('Left words.\n', 0, 4, 1, 'dup', T(1))], [M.makeMark('Right words.', 0, 5, 2, 'dup', T(2))], '');
  ok('S5: two different marks with one id on the two sides (a copied Section) both survive a join (the second is given a made id)', clash.length === 2 && new Set(clash.map((m) => m.id)).size === 2, clash);
  const mvText = 'one a mark two\nthree four five\nsix';
  const mvMarks = [mk(mvText, 'a mark', 'm', 1, 1), mk(mvText, 'four', 'f', 2, 1)];
  const mvPl = M.locate(mvText, mvMarks), from = mvText.indexOf('three'), to = mvText.indexOf('six');
  const s1 = M.splitMarks(mvText, mvMarks, mvPl, from), s2 = M.splitMarks(mvText.slice(from), s1.right, M.locate(mvText.slice(from), s1.right), to - from);
  const dest = M.joinMarks('', [], s2.left, ''), rest = M.joinMarks(mvText.slice(0, from), s1.left, s2.right, '');
  ok('S6: MOVE a stretch of lines to another Section (split twice, join): the marks on the moved words arrive with them and are found there; the marks left behind are found where they were', ids(dest).join() === 'f' && M.locate(mvText.slice(from, to), dest).f?.start === at(mvText.slice(from, to), 'four')[0] && ids(rest).join() === 'm' && M.locate(mvText.slice(0, from) + mvText.slice(to), rest).m?.start === i0 * 0 + at(mvText, 'a mark')[0], { dest, rest });
  ok('S7: moving or re-ordering a Section moves no mark (the list is the Section\'s own; the words did not change)', J(M.locate(mvText, mvMarks)) === J(mvPl));

  // U  UNDO
  const bare = mk(t0, 'brown fox'), note = mk(t0, 'lazy dog', 'r', 2, 1, 'say more');
  const sU = state(t0, bare, note);
  const cutAll = M.afterEdit(t0, t0.slice(0, 10) + t0.slice(19), sU.marks, sU.placed, T(9), { start: 10, removed: 9, added: '' });
  const undone = M.revive(t0, cutAll.marks, cutAll.cut, T(10));
  ok('U1: UNDO brings back what a cut took, with the words: the bare highlight is back, the same id, colour and place (the remark never left the list)', undone.marks.some((m) => m.id === 'm1') && undone.placed.m1 && t0.slice(undone.placed.m1.start, undone.placed.m1.end) === 'brown fox' && undone.marks.find((m) => m.id === 'm1').c === 1 && !!undone.placed.r && t0.slice(undone.placed.r.start, undone.placed.r.end) === 'lazy dog', [cutAll, undone]);
  ok('U2: undone twice is the same (an id already in the list is not added again)', M.revive(t0, undone.marks, cutAll.cut, T(11)).marks.length === undone.marks.length);
  const lonely = M.revive('Different words altogether.', [], cutAll.cut, T(10));
  ok('U3: if the words did not come back, the highlight is not brought back on other words', lonely.marks.length === 0, lonely);
  const remCut = M.afterEdit(t0, t0.slice(0, 10) + t0.slice(19), [rem], M.locate(t0, [rem]), T(9), { start: 10, removed: 9, added: '' });
  const remBack = M.revive(t0, remCut.marks, remCut.cut, T(10));
  ok('U5: a remark that lost its words is found again when they are back (no revive needed: it never left the list), with its note', remCut.marks[0].note === 'check this' && remCut.placed.m1 === null && remBack.marks.length === 1 && J(remBack.placed.m1) === J({ start: 10, end: 19 }), [remCut, remBack]);
  ok('U4: nothing cut, nothing revived: the same list back', J(M.revive(t0, [bare], [], T(10)).marks) === J([bare]));

  // P  SPEED
  const word = 'lorem ipsum dolor sit amet consectetur '; let big = '';
  while (big.length < 50000 * 6) big += word + (big.length % 17 === 0 ? 'x' + big.length + ' ' : '');
  const many = []; for (let i = 0; i < 200; i++) { const s = Math.floor((big.length / 200) * i) + 3; many.push(M.makeMark(big, s, s + 11, (i % 3) + 1, 'k' + i, T(1))); }
  const bigState = M.locate(big, many);
  const times = []; let cur = big, curMarks = many, curPl = bigState;
  for (let i = 0; i < 300; i++) { const p = 100000 + i * 7; const nt = cur.slice(0, p) + 'e' + cur.slice(p); const t = performance.now(); const x = M.afterEdit(cur, nt, curMarks, curPl, T(9), { start: p, removed: 0, added: 'e' }); times.push(performance.now() - t); cur = nt; curMarks = x.marks; curPl = x.placed; }
  times.sort((a, b) => a - b);
  ok('P1: 200 marks on 50,000 words: a typed letter (the edit told) costs under a millisecond (the median of 300, and the worst tenth)', big.length > 280000 && times[150] < 1 && times[270] < 3 && Object.values(curPl).filter(Boolean).length === 200, { median: times[150], p90: times[270], len: big.length });
  const nones = Object.entries(M).filter(([, v]) => typeof v === 'function').map(([k]) => k);
  const code = src ?? '';
  const noImports = !/^\s*import\s/m.test(code) && !/\brequire\(/.test(code), noDom = !/\b(document|window|localStorage|navigator|setTimeout|requestAnimationFrame)\b/.test(code.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, ''));
  ok('P2: nothing inside a key: the module imports nothing and has no way into a page (no document, window, storage, timer): it is a function of its arguments', noImports && noDom && nones.length >= 10, { noImports, noDom, fns: nones.length });
  const readers = [];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(ts|tsx)$/.test(e.name) && p !== FILE && /from '[^']*store\/marks'|from '\.\/marks'|from '\.\.\/store\/marks'|pageSettings\??\.marks|\.marks\b.*pageSettings/.test(lf(fs.readFileSync(p, 'utf8')))) readers.push(path.relative(SRC, p)); });
  walk(SRC);
  // TIP 0 (INK, Dec 23; Fable's brief of 8:30 am): the files that may READ the engine or `pageSettings.marks` are the five tip 0 gave a door (the Undo step's types, the join of two devices, a Section's split and join, saveJournalEntry's guard, the key's type); nothing else, and NOTHING MAKES A MARK until the screens exist: none of them calls makeMark or addMark.
  const TIP0 = ['store/carryMarks.ts', 'store/markActs.ts', 'store/partMarks.ts', 'store/persistence/journal.ts', 'types/page.ts'];
  // PARKED (tip 0's line, Dec 23, verbatim; tip 1 gives the marks their screens, so the allow-list grows by the three files that press and draw):
  //   const strangers = readers.filter((r) => !TIP0.includes(r.split(path.sep).join('/')));
  //   const makers = readers.filter((r) => /\b(makeMark|addMark)\b/.test(lf(fs.readFileSync(path.join(SRC, r), 'utf8'))));
  //   ok('P3: NOTHING MAKES A MARK until its screens exist: only tip 0\'s five files read the module or `pageSettings.marks`, and none of them calls makeMark or addMark', strangers.length === 0 && makers.length === 0, { strangers, makers }); void readers;
  // SUCCESSOR (tip 1, Dec 23): the readers are tip 0's five and tip 1's three (the list of her presses, the drawing, the open Page's state); the ONE place a mark is made is `paint` in store/markOps.ts (a press she made), and nothing else calls makeMark or addMark.
  const TIP1 = ['store/markOps.ts', 'store/markDraw.ts', 'store/markState.ts'];
  // PARKED (EXPORT, Dec 23; Fable, 11:19 pm: her Comments go out with a Word file): the line as it stood, verbatim:
  //> const strangers = readers.filter((r) => ![...TIP0, ...TIP1].includes(r.split(path.sep).join('/')));
  // SUCCESSOR: and the one door the files that go out read them by, store/commentAnchors.ts, which only reads: it writes a Comment's two ends into a copy of her words.
  // (Fable, Dec 24: and her whole Page on the phone, mobile/phonePage.ts, which only asks whether there are any, to say so in one line.) The line before, verbatim:
  //> const OUT = ['store/commentAnchors.ts'];
  //> const OUT = ['store/commentAnchors.ts', 'mobile/phonePage.ts'];
  // (Fable, Dec 24, L116: the phone shows her highlights and comments over her words, read only: mobile/phoneMarks.ts finds them with the engine's own locate and makes none.)
  //> const OUT = ['store/commentAnchors.ts', 'mobile/phonePage.ts', 'mobile/phoneMarks.ts'];
  // (Fable, Dec 24, L118: she highlights and Comments on the phone, mobile/PhoneMarking.tsx, by the desk's own markOps: it makes none itself; store/carryPageSettings.ts names one type.)
  //> const OUT = ['store/commentAnchors.ts', 'mobile/phonePage.ts', 'mobile/phoneMarks.ts', 'mobile/PhoneMarking.tsx', 'store/carryPageSettings.ts'];
  // (Fable, Dec 26, L123: her marks on a screenplay, store/scriptMarks.ts, follow her lines through the engine; they are made where every mark is, by paint.)
  //> const OUT = ['store/commentAnchors.ts', 'mobile/phonePage.ts', 'mobile/phoneMarks.ts', 'mobile/PhoneMarking.tsx', 'store/carryPageSettings.ts', 'store/scriptMarks.ts'];
  // (Fable, Dec 26, L126: Save a Copy. Putting a copy back puts its marks back with its words, reorg/copies/copyActs.ts; it makes none.)
  const OUT = ['store/commentAnchors.ts', 'mobile/phonePage.ts', 'mobile/phoneMarks.ts', 'mobile/PhoneMarking.tsx', 'store/carryPageSettings.ts', 'store/scriptMarks.ts', 'reorg/copies/copyActs.ts'];
  // SUPERSEDED (Fable, Dec 27: her ==x== comes in as a highlight, so a second place makes a mark). As it stood:
  //> const strangers = readers.filter((r) => ![...TIP0, ...TIP1, ...OUT].includes(r.split(path.sep).join('/')));
  //> const makers = readers.filter((r) => /\b(makeMark|addMark)\b/.test(lf(fs.readFileSync(path.join(SRC, r), 'utf8')))).map((r) => r.split(path.sep).join('/'));
  //> ok('P3: a mark is made in ONE place, a press she makes (store/markOps.ts paint): only tip 0\'s five files and tip 1\'s three (markOps, markDraw, markState) read the module or `pageSettings.marks`, and nothing else calls makeMark or addMark', strangers.length === 0 && makers.length === 1 && makers[0] === 'store/markOps.ts', { strangers, makers }); void readers;
  // (Fable, Dec 27, 12:34 am: "`==x==` in a note: we have highlights, so it comes in as one". store/notesImport.ts makes that highlight from her own two signs as the note is brought in; no other new maker.)
  const FROM_HER_SIGNS = ['store/notesImport.ts'];
  const strangers = readers.filter((r) => ![...TIP0, ...TIP1, ...OUT, ...FROM_HER_SIGNS].includes(r.split(path.sep).join('/')));
  const makers = readers.filter((r) => /\b(makeMark|addMark)\b/.test(lf(fs.readFileSync(path.join(SRC, r), 'utf8')))).map((r) => r.split(path.sep).join('/'));
  ok('P3: a mark is made by a press she makes (store/markOps.ts paint), or from a highlight she wrote as ==x== in a note she brings in (store/notesImport.ts): only tip 0\'s five files, tip 1\'s three, the readers named above and that one read the module or `pageSettings.marks`, and nothing else calls makeMark or addMark', strangers.length === 0 && J(makers.slice().sort()) === J(['store/markOps.ts', 'store/notesImport.ts']), { strangers, makers }); void readers;


  // X  THE SIX
  const mk2 = (t, qq, nth, id, note) => { let i = -1; for (let k = 0; k <= nth; k++) i = t.indexOf(qq, i + 1); return M.makeMark(t, i, i + qq.length, 1, id, T(1), note); };
  const shows = (t, sp) => (sp ? t.slice(sp.start, sp.end) : null);
  try { const t = 'Mara closed the ledger. She left. The lamp burned on.\n\nBy morning the quay was full. Jory asked after her. She left. Nobody looked up.'; const m = mk2(t, 'She left.', 0, 'r1', 'too abrupt?');
    const cutT = t.slice(t.indexOf('By morning')); const x = M.afterEdit(t, cutT, [m], M.locate(t, [m]), T(5)); const again = M.locate(cutT, x.marks);
    ok('X1a: a remark whose line was cut, the same short words standing elsewhere: nowhere in the session AND nowhere after a reload (a space either side is not a match)', x.placed.r1 === null && again.r1 === null && x.marks.length === 1, [x.placed, again]);
    const elsewhere = 'Mara closed the ledger. She left. The lamp was out.\n\n' + cutT;
    ok('X1b: eight or more characters of its two sides fitting IS a match (the words and their sides stand again elsewhere)', shows(elsewhere, M.locate(elsewhere, [m]).r1) === 'She left.', M.locate(elsewhere, [m]));
    const t2 = 'She turned the key. It stuck.\nHe kept the lamp by the door, and the ledger on the shelf.'; const m2 = mk2(t2, 'the', 0, 'r2', 'which key?'); const cut2 = t2.slice(t2.indexOf('He kept'));
    ok('X1c: the word "the", its line cut, many others standing: nowhere after the cut and after a reload', M.afterEdit(t2, cut2, [m2], M.locate(t2, [m2]), T(5)).placed.r2 === null && M.locate(cut2, [m2]).r2 === null, M.locate(cut2, [m2]));
    const head = 'Hello world. More'; const short = M.makeMark(head, 0, 12, 1, 's', T(1), 'n'); const moved = 'Intro\n' + head;
    ok('X1d: both its sides SHORT and fitting whole is a match (a mark at the start of a Page, its words and its few characters standing again)', shows(moved, M.locate(moved, [short]).s) === 'Hello world.' && short.pre === '', [short, M.locate(moved, [short])]);
    const longq = 'a sentence of well over twenty four characters long'; const lt = 'Before it. ' + longq + ' After it, all of it, for a good while.'; const lm = M.makeMark(lt, 11, 11 + longq.length, 1, 'l', T(1));
    ok('X1e: its own words 24 or longer are a match whatever stands round them', shows('Entirely other sides: ' + longq + ' and others', M.locate('Entirely other sides: ' + longq + ' and others', [lm]).l) === longq);
  }catch (e) { ok('X block 1 threw: ' + String(e.message).slice(0, 80), false); }
  try { const base = 'The harbour was quiet when she came in.\n\nJory had gone.\n\nThe tide table was wrong.'; const m = mk2(base, 'The harbour was quiet when she came in.', 0, 'r3', 'slow start');
    const tB = base.replace('quiet when', 'quiet and dark when'), tA = base.replace('Jory had gone.', 'Jory had gone home.'); const pl = M.locate(base, [m]);
    const A = M.afterEdit(base, tA, [m], pl, T(6)), B = M.afterEdit(base, tB, [m], pl, T(7)); const joined = mergeText(base, tA, tB).text;
    const ab = M.mergeMarks(A.marks, B.marks, joined), ba = M.mergeMarks(B.marks, A.marks, joined);
    ok('X2: two devices, the stamps equal, she edited INSIDE the mark on one: the join takes the one whose words stand in the joined words, whichever list is first', shows(joined, M.locate(joined, ab).r3) === 'The harbour was quiet and dark when she came in.' && shows(joined, M.locate(joined, ba).r3) === 'The harbour was quiet and dark when she came in.' && J(ab) === J(ba), [ab, ba, joined]);
    ok('X2b: a newer stamp still wins whatever the words say, and a tie that is a delete still goes to the delete (the words are only for an equal stamp that is not a delete)', M.mergeMarks([{ ...A.marks[0], at: T(9), c: 3 }], B.marks, joined)[0].c === 3 && M.mergeMarks([{ id: 'r3', at: T(7), gone: true }], B.marks, joined)[0].gone === true);
  }catch (e) { ok('X block 2 threw: ' + String(e.message).slice(0, 80), false); }
  try { const t = 'Ilse Varro kept teh ledger.'; const a = mk2(t, 'teh', 0, 'h1'), b = mk2(t, 'Ilse', 0, 'h2', 'her name again'); const pl = M.locate(t, [a, b]);
    const t2 = t.replace('teh', 'the'), i = t.indexOf('teh'); const s1 = M.afterEdit(t, t2, [a, b], pl, T(5), { start: i, removed: 3, added: 'the', swap: true });
    const t3 = t.replace('Ilse', 'Elsa'); const s2 = M.afterEdit(t, t3, [a, b], pl, T(5), { start: 0, removed: 4, added: 'Elsa', swap: true });
    ok('X3a: a spelling fix told as a swap of the whole word: the highlight moves onto the new word (not gone)', !s1.marks[0].gone && shows(t2, s1.placed.h1) === 'the' && s1.marks[0].q === 'the' && s1.cut.length === 0, s1);
    ok('X3b: Rename Everywhere on a remark told as a swap: the remark moves onto the new name, note kept', shows(t3, s2.placed.h2) === 'Elsa' && s2.marks[1].note === 'her name again' && s2.marks[1].q === 'Elsa', s2);
    const s3 = M.afterEdit(t, t2, [a, b], pl, T(5), { start: i, removed: 3, added: 'the' });
    ok('X3c: the same told as typing or pasting over it (no swap) is still a cut', s3.marks[0].gone === true && s3.cut.length === 1, s3);
    const s4 = M.afterEdit(t, t.replace('kept teh ledger', 'held it'), [a, b], pl, T(5), { start: i - 5, removed: 14, added: 'held it', swap: true });
    ok('X3d: a swap that is not exactly the marked words is not a move: it follows the ordinary rules (here, its words gone: a cut)', s4.marks[0].gone === true, s4);
  }catch (e) { ok('X block 3 threw: ' + String(e.message).slice(0, 80), false); }
  try { const big = 'word '.repeat(50000); const m = M.makeMark(big, 0, big.length - 1, 1, 'b', T(1)); const sz = JSON.stringify(m).length;
    ok('X4a: a highlight over 50,000 words keeps its first 200 characters, its last 200 and its length: about a kilobyte, not 244', sz < 1500 && m.q.length === 200 && m.qe.length === 200 && m.n === big.length - 1, { sz, q: m.q.length, qe: m.qe?.length, n: m.n });
    const pre = 'Heading.\n' + big; const pb = M.locate(pre, [m]);
    ok('X4b: and it is found again by its two ends and its length (a line put above it)', J(pb.b) === J({ start: 9, end: 9 + big.length - 1 }), pb);
    const other = 'Heading.\n' + big.slice(0, 20000) + 'extra ' + big.slice(20000);
    ok('X4c: a stretch with the same two ends and ANOTHER length is not the mark (placed nowhere)', M.locate(other, [m]).b === null || (M.locate(other, [m]).b.end - M.locate(other, [m]).b.start) === big.length - 1, M.locate(other, [m]));
    const cx = M.afterEdit(big, big.slice(0, 9000) + 'X' + big.slice(9000), [m], M.locate(big, [m]), T(5), { start: 9000, removed: 0, added: 'X' });
    ok('X4d: an edit inside it keeps it and its shape (the two ends, the new length)', cx.marks[0].n === big.length && cx.marks[0].q.length === 200 && cx.placed.b?.end === big.length, cx.marks[0].n);
    const mid = M.makeMark('x'.repeat(30) + 'm'.repeat(400) + 'y'.repeat(30), 30, 430, 1, 'e', T(1));
    ok('X4e: 400 characters are kept whole; one more is cut to its ends', mid.q.length === 400 && mid.qe === undefined && M.makeMark('m'.repeat(401), 0, 401, 1, 'f', T(1)).qe?.length === 200);
  }catch (e) { ok('X block 4 threw: ' + String(e.message).slice(0, 80), false); }
  try { const t = 'x'.repeat(10) + ' ' + 'a fair sentence of eleven words that she marks and then clears. '.repeat(3); let list = [];
    for (let k = 0; k < 2000; k++) { list = M.addMark(list, M.makeMark(t, 11, 73, 1, 'k' + k, T(1))); list = list.map((y) => (y.id === 'k' + k ? M.clearMark(y, T(2)) : y)); }
    const kb = JSON.stringify(list).length / 1024;
    ok('X5a: a delete keeps its id and its time only: 2,000 made and cleared leave a small stamp each (130 KB at most, not 380)', kb < 130 && list.every((y) => J(Object.keys(y).sort()) === J(['at', 'gone', 'id'])), kb);
    const now = '2027-06-30T00:00:00.000Z', old = { id: 'o', at: '2026-12-22T00:00:00.000Z', gone: true }, young = { id: 'y', at: '2027-03-01T00:00:00.000Z', gone: true }, liveOld = M.makeMark(t, 11, 73, 1, 'v', '2026-01-01T00:00:00.000Z');
    const pr = M.pruneMarks([old, young, liveOld], now);
    ok('X5b: a delete goes after 180 days; a younger one stays; a live mark never goes by its age', J(pr.map((m) => m.id)) === J(['y', 'v']), pr);
    ok('X5c: a stored stamp with nothing else is read as one (and a mark with no words and no delete is junk)', J(M.readPageMarks([{ id: 'g', at: T(1), gone: true }, { id: 'j', at: T(1) }])) === J([{ id: 'g', at: T(1), gone: true }]));
  }catch (e) { ok('X block 5 threw: ' + String(e.message).slice(0, 80), false); }
  try { const k = M.readPageMarks([{ id: 'n', q: 'words', pre: '', post: '', c: 1, at: T(1), kind: 'strike' }])[0];
    ok('X6a: a field this copy of the app does not know is carried when a list is read', k.kind === 'strike', k);
    const tt = 'one two three four'; const km = { ...M.makeMark(tt, 4, 7, 1, 'u', T(1)), kind: 'strike' };
    const moved = M.afterEdit(tt, 'zero ' + tt, [km], M.locate(tt, [km]), T(5), { start: 0, removed: 0, added: 'zero ' });
    const across = M.splitMarks(tt, [{ ...M.makeMark(tt, 2, 9, 1, 'w', T(1)), kind: 'strike' }], M.locate(tt, [{ ...M.makeMark(tt, 2, 9, 1, 'w', T(1)) }]), 5);
    ok('X6b: and through an edit, a merge, a split across the cut (both halves) and a join', moved.marks[0].kind === 'strike' && M.mergeMarks([km], [])[0].kind === 'strike' && across.left[0].kind === 'strike' && across.right[0].kind === 'strike' && M.joinMarks('', [], [km], '')[0].kind === 'strike', [moved.marks[0], across]);
  }catch (e) { ok('X block 6 threw: ' + String(e.message).slice(0, 80), false); }
  try { const tt = 'one two three four five six seven eight nine ten'; const ms = [M.makeMark(tt, 4, 7, 1, 'a', T(1)), M.makeMark(tt, 40, 43, 2, 'z', T(1))]; const pl = M.locate(tt, ms);
    const x = M.afterEdit(tt, 'ab' + tt, ms, pl, T(5), { start: 0, removed: 0, added: 'ab' });
    ok('X7a: a mark the edit did not touch is the SAME object after it (its place shifted, its list not rewritten): the hint never causes a save by itself', x.marks[1] === ms[1] && x.placed.z.start === 42, x);
    const moved = x.marks.map((m) => ({ ...m, h: (m.h ?? 0) + 99 }));
    ok('X7b: needsSave compares everything but the hint: a list that differs only in `h` needs none; a colour, a note, a delete or a new mark does', M.needsSave(x.marks, moved) === false && M.needsSave(x.marks, x.marks.map((m, i) => (i ? { ...m, c: 1 } : m))) === true && M.needsSave(x.marks, [...x.marks, ms[0]]) === true && M.needsSave(x.marks, x.marks.map((m, i) => (i ? M.clearMark(m, T(7)) : m))) === true);
    const hs = M.withHints(x.marks, x.placed);
    ok('X7c: withHints writes the places as hints at a moment she is saving anyway; a list whose hints are right is the same list back', hs[1].h === 42 && M.withHints(hs, x.placed) === hs && M.needsSave(x.marks, hs) === false, hs);
  }catch (e) { ok('X block 7 threw: ' + String(e.message).slice(0, 80), false); }

  // R  READ
  const rd = M.readPageMarks([{ id: 'a', q: 'x y', pre: 'p', post: 'q', c: 2, at: T(1), note: 'n'.repeat(900) }, { id: 'b', q: '', pre: '', post: '', c: 1, at: T(1) }, { id: 'a', q: 'dup', pre: '', post: '', c: 1, at: T(1) }, { id: 'c', q: 'ok', pre: '', post: '', c: 7, at: T(1) }, 'junk', null, { id: 'g', q: 'gone', pre: '', post: '', c: 1, at: T(1), gone: true }]);
  //> ok('R1: a stored list read safely: junk dropped, an empty q dropped, a repeated id dropped, a colour outside the three made the first, a note cut at 500, a delete kept', J(rd.map((m) => m.id)) === J(['a', 'c', 'g']) && rd[0].note.length === 500 && rd[1].c === 1 && rd[2].gone === true && J(M.readPageMarks('x')) === '[]' && J(M.readPageMarks(undefined)) === '[]', rd);
  // SUCCESSOR (MOBILE-B; Fable, Dec 24, 8:21 pm: two wordings kept one under the other are longer than one typed)
  ok('R1: a stored list read safely: junk dropped, an empty q dropped, a repeated id dropped, a colour outside the three made the first, a long note read back whole (two wordings kept together), a delete kept', J(rd.map((m) => m.id)) === J(['a', 'c', 'g']) && rd[0].note.length === 900 && rd[1].c === 1 && rd[2].gone === true && J(M.readPageMarks('x')) === '[]' && J(M.readPageMarks(undefined)) === '[]', rd);
  ok('R2: pre and post are cut to 24 characters, the side that touches the words', (() => { const m = M.makeMark('x'.repeat(40) + 'WORDS' + 'y'.repeat(40), 40, 45, 1, 'z', T(1)); return m.pre === 'x'.repeat(24) && m.post === 'y'.repeat(24) && m.q === 'WORDS'; })());
  let lst = []; for (let i = 0; i < 200; i++) lst = M.addMark(lst, M.makeMark(big, i * 20 + 3, i * 20 + 9, 1, 'c' + i, T(1)));
  const full = M.addMark(lst, M.makeMark(big, 5000, 5006, 1, 'extra', T(1)));
  ok('R3: at 200 live it says so and makes none more (the same list back); a delete frees one', lst.length === 200 && M.atMarkCap(lst) === true && full === lst && !M.atMarkCap(lst.map((m, i) => (i === 0 ? { ...m, gone: true } : m))), { n: lst.length, cap: M.atMarkCap(lst) });
  ok('R4: a mark of nothing (an empty or all-space stretch) is not made, and a colour is one of three', M.makeMark('abc def', 3, 4, 1, 'e', T(1)) === null && M.makeMark('abc def', 2, 2, 1, 'e', T(1)) === null && M.makeMark('abc def', 0, 3, 9, 'e', T(1))?.c === 1);
  return out;
}

const real = await checks(REAL);
const swap = (a, b) => { if (REAL === null || !REAL.includes(a)) throw new Error('did not land'); return REAL.replace(a, b); };
const MUTANTS = [
  ['typing right after a mark grows it', () => swap('if (b <= p)', 'if (b < p)'), /^K2|^K1:/],
  ['an edit inside a mark drops it', () => swap('/*INSIDE*/', '/*INSIDE*/ return null;'), /^K1/],
  ['a cut takes a remark too', () => swap('/*BARE*/ if (!m.note)', '/*BARE*/ if (true)'), /^K7/],
  ['the last place is not a hint (the first of two is always taken)', () => swap('/*HINT*/ hint >= 0 ?', '/*HINT*/ false ?'), /^F2/],
  ['the words in two places and no side matching are guessed', () => swap('/*AMBIG*/', '/*AMBIG*/ if (best >= 0) return span(best);'), /^F5/],
  ['a merge where the older stamp wins', () => swap('/*NEWER*/ s.at > had.at', '/*NEWER*/ s.at < had.at'), /^J\((b|c)\)/],
  ['a merge tie goes to the live mark', () => swap('(s.at === had.at && s.gone && !had.gone)', '(s.at === had.at && !s.gone && had.gone)'), /^J\(d\)/],
  ['a split loses the mark across the cut', () => swap('/*ACROSS*/', '/*ACROSS*/ continue;'), /^S2/],
  ['a split\'s second id is drawn, not made', () => swap("m.id + '~2'", "m.id + '~' + Math.random()"), /^S3/],
  ['a join drops a clashing id', () => swap('/*CLASH*/', '/*CLASH*/ continue;'), /^S5/],
  ['a revive adds a mark again that is in the list', () => swap('/*ONCE*/ if (have.has(c.id)) continue;', '/*ONCE*/'), /^U2/],
  ['the module reaches for the page', () => swap('export const SIDE', 'const probe = typeof document; export const SIDE'), /^P2/],
  ['a place counts on any one character of its sides (the old rule)', () => swap('/*SIDES*/ tail(at) + head(at) >= 8', '/*SIDES*/ tail(at) + head(at) > 0'), /^X1a|^F4/],
  ['the tie takes the first list whatever the words say', () => swap('/*TIE*/', '/*TIE*/ if (true) continue;'), /^X2:/],
  ['a swap is not told apart from typing over', () => swap('/*SWAP*/ swap &&', '/*SWAP*/ false &&'), /^X3a/],
  ['a long highlight keeps all its words', () => swap('/*LONG*/ 400', '/*LONG*/ 1e9'), /^X4a/],
  ['a delete keeps the words it had', () => swap('/*STAMP*/', '/*STAMP*/ return { ...m, gone: true, at };'), /^X5a/],
  ['a delete never goes', () => swap('/*PRUNE*/', '/*PRUNE*/ return list as Stored[];'), /^X5b/],
  ['a field it does not know is dropped on read', () => swap('/*UNKNOWN*/ ...r,', '/*UNKNOWN*/'), /^X6a/],
  ['an untouched mark is rewritten for its hint', () => swap('/*STILL*/ m);', '/*STILL*/ { ...m, h: moved.start });'), /^X7a/],
  ['the cap is not kept', () => swap('/*CAP*/ liveCount(list) >= MARK_CAP', '/*CAP*/ false'), /^R3/],
];

let failed = 0, total = 0;
for (const [name, pass, detail] of real) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 500)}]`}`); }
for (const [what, make, expect] of MUTANTS) {
  total += 1;
  let red = false, landed = true;
  try { const out = await checks(make()); red = out.some(([name, pass]) => !pass && expect.test(name)); } catch (e) { landed = false; }
  if (!(red && landed)) failed += 1;
  console.log(`${red && landed ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}${landed ? '' : '  [did not land]'}`);
}
console.log(`\nMARKS-ENGINE-DEC22 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
