// I2b, HER SWATCHES ACROSS TWO DEVICES, BROWSERLESS (Fable, Dec 21, 3:48 pm: "(a) two devices each add a swatch offline and both survive, (b) a delete on one device isn't undone by the other, (c) every other Project
// field and Board box merges byte-for-byte as before"). The real store/carrySwatches.ts, store/inkSwatches.ts and store/boxTombstones.ts are bundled as they stand (esbuild, in memory); nothing is stubbed. The two
// call sites in persistence/syncApply.ts (a Project) are read as text here and run for real in ink-swatches-sync-dec21.mjs (the browser check). Each law has a mutant that must land and turn its own check red.
//   A  two devices each add a swatch offline: both survive, whichever copy wins, for a Project and for the Shelf's board-meta box (alone, and through mergeBoxLists, both ways round)
//   B  a delete on one device is not undone by the other (the newer stamp wins; a tie goes to the delete), for a Project and for the box
//   C  every other field of a Project and every other box of a Board merges as before: no swatch on the other side -> the winner comes back as the same object, byte for byte; mergeBoxLists with no swatch anywhere
//      equals the old function over thousands of seeded pairs; a Project's other docSettings keys, and the other copy's other fields, are not touched; the winner's box time is not moved
//   D  the merge is the same set whichever way round, and a second carry changes nothing; two homes of 20 swatches each are all kept (nothing is dropped for her; she removes one to add another)
//   W  the wiring: syncApply carries a Project's swatches in the two places a Project is merged (the newer pull; the unsynced copy here), and mergeBoxLists carries a box's
// Run: node scripts/harness/ink-swatches-sync-unit-dec21.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const esbuild = createRequire(require.resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const read = (...p) => { try { return lf(fs.readFileSync(path.join(SRC, ...p), 'utf8')); } catch { return null; } };
const J = (v) => JSON.stringify(v);
let n = 0;

/** The three modules, bundled as one; `mutate` rewrites one file's text on the way in. A missing module is not a crash: every check then reads red. */
async function load(mutate) {
  try {
    const res = await esbuild.build({
      stdin: { contents: "export * from './store/boxTombstones'; export * from './store/inkSwatches'; export * from './store/carrySwatches';", resolveDir: SRC, loader: 'ts' },
      bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent',
      plugins: [{ name: 'mutate', setup(b) { b.onLoad({ filter: /\.ts$/ }, (a) => { const t = lf(fs.readFileSync(a.path, 'utf8')); return { contents: mutate ? mutate(a.path.replace(/\\/g, '/'), t) : t, loader: 'ts' }; }); } }],
    });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 120) }; }
}

const T = (k) => `2026-12-21T10:00:${String(k).padStart(2, '0')}.000Z`;
const sw = (id, hex, k, extra = {}) => ({ id, hex, at: T(k), ...extra });
const ids = (list) => (list ?? []).map((s) => s.id).sort();
const liveIds = (list) => (list ?? []).filter((s) => !s.gone).map((s) => s.id).sort();
const project = (id, swatches, extra = {}, upd = 10) => ({ id, title: 'P' + id, updatedAt: T(upd), docSettings: { font: 'Serif', ...(swatches ? { swatches } : {}) }, ...extra });
const meta = (swatches, upd = 10, extra = {}) => ({ id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T(upd), ...(swatches ? { inkSwatches: swatches } : {}), ...extra });
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// the function as it stood before I2b (store/boxTombstones.ts at 54f3b56f6), copied so the byte-for-byte law has something to be equal to
const OLD = `
const changedAt = (b) => [b.updatedAt, b.deletedAt, b.purgedAt].filter((x) => !!x).sort().pop() ?? '';
const isPurged = (b) => !!b.purgedAt;
const isHiddenSelf = (b) => !!b.deletedAt || !!b.purgedAt;
return function mergeBoxLists(primary, secondary) {
  const a = primary ?? [], b = secondary ?? [];
  const bById = new Map(b.map(x => [x.id, x]));
  const out = [];
  const seen = new Set();
  for (const p of a) {
    seen.add(p.id);
    const s = bById.get(p.id);
    if (!s) { out.push(p); continue; }
    if (isPurged(p)) { out.push(p); continue; }
    if (isPurged(s)) { out.push(s); continue; }
    out.push(changedAt(s) > changedAt(p) ? s : p);
  }
  for (const s of b) if (!seen.has(s.id) && isHiddenSelf(s)) out.push(s);
  return out;
};`;
const oldMerge = new Function(OLD)();

function randomBoxes(r, side) {
  const out = [];
  const count = Math.floor(r() * 6);
  for (let i = 0; i < count; i++) {
    const b = { id: 'b' + Math.floor(r() * 5), kind: r() < 0.2 ? 'board-meta' : 'note', x: Math.floor(r() * 9), y: 0, w: 1, h: 1, z: 0, updatedAt: T(Math.floor(r() * 20)), side };
    if (r() < 0.2) b.deletedAt = T(Math.floor(r() * 20));
    if (r() < 0.1) b.purgedAt = T(Math.floor(r() * 20));
    if (!out.some((x) => x.id === b.id)) out.push(b);
  }
  return out;
}

async function checks(mutate) {
  const M = await load(mutate);
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  const gone = (name) => ok(name, false, M.error ?? 'not built');
  if (M.error || !M.carryProjectSwatches || !M.carryBoxSwatches || !M.mergeBoxLists) {
    for (const id of ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3', 'C4', 'C5', 'D1', 'D2', 'D3']) gone(id + ': store/carrySwatches.ts is not built');
    return out;
  }
  const { carryProjectSwatches, carryBoxSwatches, mergeBoxLists } = M;
  const carryP = (w, o) => { const win = JSON.parse(J(w)); const changed = carryProjectSwatches(win, JSON.parse(J(o))); return { win, changed }; };

  // A: both survive
  {
    const here = project('p', [sw('a', '#111111', 1)]), there = project('p', [sw('b', '#222222', 2)], {}, 20);
    const x = carryP(there, here), y = carryP(here, there);
    ok('A1: a Project: two devices each add a swatch offline: both survive, whichever copy wins the Project', J(liveIds(x.win.docSettings.swatches)) === J(['a', 'b']) && J(liveIds(y.win.docSettings.swatches)) === J(['a', 'b']) && x.changed && y.changed, { x: ids(x.win.docSettings.swatches), y: ids(y.win.docSettings.swatches) });
    const bx = carryBoxSwatches(meta([sw('a', '#111111', 1)], 20), meta([sw('b', '#222222', 2)], 10)), by = carryBoxSwatches(meta([sw('b', '#222222', 2)], 10), meta([sw('a', '#111111', 1)], 20));
    ok('A2: the Shelf\'s board-meta box: the same, whichever box wins', J(liveIds(bx.inkSwatches)) === J(['a', 'b']) && J(liveIds(by.inkSwatches)) === J(['a', 'b']), { bx: ids(bx.inkSwatches), by: ids(by.inkSwatches) });
    const m1 = mergeBoxLists([meta([sw('a', '#111111', 1)], 20), { id: 'n', kind: 'note', x: 1, y: 1, w: 1, h: 1, z: 0, updatedAt: T(3) }], [meta([sw('b', '#222222', 2)], 10)]);
    const m2 = mergeBoxLists([meta([sw('b', '#222222', 2)], 10)], [meta([sw('a', '#111111', 1)], 20)]);
    ok('A3: through mergeBoxLists, the one merge of a Board, in both orders: the newer box wins and holds both swatches; the other cards are as they were', J(liveIds(m1[0].inkSwatches)) === J(['a', 'b']) && J(liveIds(m2[0].inkSwatches)) === J(['a', 'b']) && m1.length === 2 && m1[1].id === 'n', { m1: m1.map((b) => [b.id, ids(b.inkSwatches)]), m2: m2.map((b) => [b.id, ids(b.inkSwatches)]) });
    const same = carryP(project('p', [sw('a', '#111111', 1)]), project('p', [sw('a', '#111111', 1)]));
    ok('A4: the same swatch on both devices is one swatch, and nothing is carried', same.changed === false && J(ids(same.win.docSettings.swatches)) === J(['a']));
  }

  // B: a delete is not undone
  {
    const live = project('p', [sw('a', '#111111', 1), sw('c', '#333333', 1)], {}, 30), deleted = project('p', [sw('a', '#111111', 5, { gone: true }), sw('c', '#333333', 1)], {}, 20);
    const x = carryP(live, deleted);
    ok('B1: a Project: the device that deleted a swatch (newer stamp) is not undone by a copy that still holds it, even when that copy wins the Project', J(liveIds(x.win.docSettings.swatches)) === J(['c']) && x.win.docSettings.swatches.find((s) => s.id === 'a')?.gone === true, ids(x.win.docSettings.swatches));
    const tie = carryP(project('p', [sw('a', '#111111', 5)], {}, 30), project('p', [sw('a', '#111111', 5, { gone: true })], {}, 20));
    ok('B2: a tie goes to the delete', J(liveIds(tie.win.docSettings.swatches)) === J([]) && tie.changed, ids(tie.win.docSettings.swatches));
    const back = carryP(project('p', [sw('a', '#999999', 9)], {}, 30), project('p', [sw('a', '#111111', 5, { gone: true })], {}, 20));
    const bb = mergeBoxLists([meta([sw('a', '#111111', 1)], 30)], [meta([sw('a', '#111111', 5, { gone: true })], 10)]);
    ok('B3: a swatch she made again afterwards (a newer stamp) stands over the older delete; and the Shelf\'s box keeps the delete against an older copy', J(liveIds(back.win.docSettings.swatches)) === J(['a']) && J(liveIds(bb[0].inkSwatches)) === J([]) && bb[0].inkSwatches[0].gone === true);
  }

  // C: nothing else moves
  {
    const w = project('p', [sw('a', '#111111', 1)], { title: 'Mine', words: 99 }, 30), o = project('p', [sw('b', '#222222', 2)], { title: 'Theirs', words: 5, extra: 'x' }, 20);
    const x = carryP(w, o);
    const rest = (p) => { const q = JSON.parse(J(p)); delete q.docSettings.swatches; return J(q); };
    ok('C1: the winning Project keeps every other field, and docSettings keeps every other key; nothing of the other copy but its swatches comes over, and the time is not moved here (the caller stamps it)', rest(x.win) === rest(w) && x.win.updatedAt === w.updatedAt && !('extra' in x.win));
    const noSw = carryP(project('p', null, { title: 'A' }), project('p', null, { title: 'B' })), oneSide = carryP(project('p', [sw('a', '#111111', 1)]), project('p', null));
    ok('C2: no swatch on the other side, or none anywhere: nothing is carried and the Project is the same, byte for byte', noSw.changed === false && J(noSw.win) === J(project('p', null, { title: 'A' })) && oneSide.changed === false && J(oneSide.win) === J(project('p', [sw('a', '#111111', 1)])));
    const win = meta([sw('a', '#111111', 1)], 20, { color: 'red' }), lose = meta([sw('b', '#222222', 2)], 10, { color: 'blue' });
    const bx = carryBoxSwatches(win, lose);
    ok('C3: a box: only inkSwatches change; its other fields and its own time stay the winner\'s; a box with nothing to carry is the SAME object', bx.updatedAt === win.updatedAt && bx.color === 'red' && carryBoxSwatches(win, meta(null)) === win && carryBoxSwatches(win, meta([])) === win && carryBoxSwatches({ id: 'n', kind: 'note', x: 0, y: 0, w: 1, h: 1, z: 0 }, lose).inkSwatches === undefined);
    let same = true, count = 0;
    const r = rng(7);
    for (let i = 0; i < 4000; i++) {
      const a = randomBoxes(r, 'a'), b = randomBoxes(r, 'b');
      count += 1;
      if (J(mergeBoxLists(a, b)) !== J(oldMerge(a, b))) { same = false; break; }
    }
    ok(`C4: with no swatch on either side, mergeBoxLists is the old function, byte for byte, over ${count} seeded pairs (tombstones, purge markers and ties among them)`, same);
    const kept = mergeBoxLists([meta([sw('a', '#111111', 1)], 20, { deletedAt: T(25) })], [meta([sw('b', '#222222', 2)], 10)]);
    ok('C5: a purged or tombstoned box is still as the old rule says (the purge marker is final); the swatch carry never un-hides one', kept.length === 1 && kept[0].deletedAt === T(25));
  }

  // D: a merge is a set
  {
    const A = [sw('a', '#111111', 1), sw('b', '#222222', 4, { gone: true })], B = [sw('b', '#222222', 2), sw('c', '#333333', 3)];
    const x = carryP(project('p', A, {}, 10), project('p', B, {}, 20)), y = carryP(project('p', B, {}, 20), project('p', A, {}, 10));
    ok('D1: the same set of swatches whichever copy wins', J(ids(x.win.docSettings.swatches)) === J(ids(y.win.docSettings.swatches)) && J(x.win.docSettings.swatches.map((s) => [s.id, !!s.gone]).sort()) === J(y.win.docSettings.swatches.map((s) => [s.id, !!s.gone]).sort()));
    const again = carryP(x.win, project('p', B, {}, 20));
    ok('D2: a second carry of the same copy changes nothing (a pull that comes back does not loop)', again.changed === false);
    const big1 = Array.from({ length: 20 }, (_, i) => sw('x' + i, '#10' + String(10 + i) + '10', 1)), big2 = Array.from({ length: 20 }, (_, i) => sw('y' + i, '#20' + String(10 + i) + '20', 2));
    const b = carryP(project('p', big1), project('p', big2));
    ok('D3: two homes of 20 are 40, all kept: nothing is dropped for her', liveIds(b.win.docSettings.swatches).length === 40);
  }
  return out;
}

// the wiring, read as text
const tomb = read('store', 'boxTombstones.ts');
const syncSrc = read('store', 'persistence', 'syncApply.ts');
function wiring() {
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  const s = syncSrc ?? '', t = tomb ?? '';
  const calls = (s.match(/carryProjectSwatches\(/g) ?? []).length;
  // PARKED, NOT DELETED (Fable, Dec 24, the L113 join): "Both Right" (store/carryKept.ts) joins in the same two places, so each carry is named first and the two act together. W1, W3, W4 and W5 as they stood, verbatim, each above its successor:
  //> ok('W1: syncApply carries a Project\'s swatches in the two places a Project is merged: the pulled copy that is newer, and the unsynced copy here', calls === 2 && /name === 'projects'/.test(s) && /if \(carryProjectSwatches\(inc,/.test(s) && /carryProjectSwatches\(loc,/.test(s), { calls });
  ok('W1: syncApply carries a Project\'s swatches in the two places a Project is merged: the pulled copy that is newer, and the unsynced copy here', calls === 2 && /name === 'projects'/.test(s) && /const swatched = carryProjectSwatches\(inc,/.test(s) && /const swatched = !!loc && carryProjectSwatches\(loc,/.test(s), { calls });
  ok('W2: mergeBoxLists carries a box\'s swatches for the box that wins, whichever side wins', (t.match(/carryBoxSwatches\(/g) ?? []).length >= 2 && /import \{ carryBoxSwatches \} from '\.\/carrySwatches'/.test(t));
  //> ok('W3: a Project that wins by the newer pull and gains a swatch is sent back stamped one millisecond after the pulled copy, and marked unsynced', /carryProjectSwatches\(inc, [^)]*\)\) \{\s*inc\.updatedAt = new Date\(Date\.parse\(rec\.updatedAt\) \+ 1\)[^\n]*\n\s*dirty\[name\]\.add\(rec\.id\); persistDirty\(\);/.test(s));
  // PARKED, NOT DELETED (Fable, Dec 24, the L117 join): her Index (store/carryIndex.ts) is a third carry in the same two places, each asked by name before any acts. W3, W4 and W5 as they stood, verbatim, each above its successor:
  //> ok('W3: a Project that wins by the newer pull and gains a swatch is sent back stamped one millisecond after the pulled copy, and marked unsynced', /const swatched = carryProjectSwatches\(inc, [^;]*;\s*const kept = [^;]*;\s*if \(swatched \|\| kept\) \{\s*inc\.updatedAt = new Date\(Date\.parse\(rec\.updatedAt\) \+ 1\)[^\n]*\n\s*dirty\[name\]\.add\(rec\.id\); persistDirty\(\);/.test(s));
  ok('W3: a Project that wins by the newer pull and gains a swatch is sent back stamped one millisecond after the pulled copy, and marked unsynced', /const swatched = carryProjectSwatches\(inc, [^;]*;\s*const kept = [^;]*;\s*const indexed = carryProjectIndex\(inc, [^;]*;\s*if \(swatched \|\| kept \|\| indexed\) \{\s*inc\.updatedAt = new Date\(Date\.parse\(rec\.updatedAt\) \+ 1\)[^\n]*\n\s*dirty\[name\]\.add\(rec\.id\); persistDirty\(\);/.test(s));
  // Fable, Dec 22, 7:05 am: the unsynced copy's time moves only when it already beats the pulled copy (an older copy stamped up over a pulled one would win the account over a newer title, font and Trash); the colour a pulled copy gained is written now
  //> ok('W4: an unsynced Project that takes a pulled copy\'s swatch moves its time (one millisecond) only when it is already newer than the pulled copy', /carryProjectSwatches\(loc, [^)]*\)\) \{\s*if \(loc\.updatedAt > rec\.updatedAt\) loc\.updatedAt = new Date\(Date\.parse\(loc\.updatedAt\) \+ 1\)/.test(s) && !/loc\.updatedAt <= rec\.updatedAt/.test(s));
  //> ok('W4: an unsynced Project that takes a pulled copy\'s swatch moves its time (one millisecond) only when it is already newer than the pulled copy', /const swatched = !!loc && carryProjectSwatches\(loc, [^;]*;\s*const kept = [^\n]*\n\s*if \(loc && \(swatched \|\| kept\)\) \{\s*if \(loc\.updatedAt > rec\.updatedAt\) loc\.updatedAt = new Date\(Date\.parse\(loc\.updatedAt\) \+ 1\)/.test(s) && !/loc\.updatedAt <= rec\.updatedAt/.test(s));
  ok('W4: an unsynced Project that takes a pulled copy\'s swatch moves its time (one millisecond) only when it is already newer than the pulled copy', /const swatched = !!loc && carryProjectSwatches\(loc, [^;]*;\s*const kept = [^\n]*\n\s*const indexed = !!loc && carryProjectIndex\(loc, [^\n]*\n\s*if \(loc && \(swatched \|\| kept \|\| indexed\)\) \{\s*if \(loc\.updatedAt > rec\.updatedAt\) loc\.updatedAt = new Date\(Date\.parse\(loc\.updatedAt\) \+ 1\)/.test(s) && !/loc\.updatedAt <= rec\.updatedAt/.test(s));
  //> ok('W5: a pulled Project that wins and gains a swatch is written at once (scheduleFlush), as sendSkyBack does, for a write from another window has flushAfter false', /carryProjectSwatches\(inc, [^)]*\)\) \{[^}]*persistDirty\(\); scheduleFlush\(name\);/.test(s));
  //> ok('W5: a pulled Project that wins and gains a swatch is written at once (scheduleFlush), as sendSkyBack does, for a write from another window has flushAfter false', /const kept = carryProjectKept\(inc, [^;]*;\s*if \(swatched \|\| kept\) \{[^}]*persistDirty\(\); scheduleFlush\(name\);/.test(s));
  ok('W5: a pulled Project that wins and gains a swatch is written at once (scheduleFlush), as sendSkyBack does, for a write from another window has flushAfter false', /const kept = carryProjectKept\(inc, [^;]*;\s*const indexed = carryProjectIndex\(inc, [^;]*;\s*if \(swatched \|\| kept \|\| indexed\) \{[^}]*persistDirty\(\); scheduleFlush\(name\);/.test(s));
  const home = read('store', 'inkSwatchHome.ts') ?? '';
  ok('W6: the Shelf\'s swatches are read from the Shelf alone (peekSystemBoard), not by copying and sorting her whole library (getJournalEntries)', /peekSystemBoard\('shelf'\)/.test(home) && !/getJournalEntries\(/.test(home));
  return out;
}

const MUTANTS = [
  ['the Project carry is switched off', 'store/carrySwatches.ts', 'const merged = carriedSwatches((winner.docSettings', 'return false; const merged = carriedSwatches((winner.docSettings', /^A1|^D1/],
  ['the box carry is switched off', 'store/carrySwatches.ts', "if (winner.kind !== 'board-meta' || other.kind !== 'board-meta') return winner;", 'return winner;', /^A2|^A3/],
  ['mergeBoxLists forgets to carry for the winner on the other side', 'store/boxTombstones.ts', 'changedAt(s) > changedAt(p) ? carryBoxSwatches(s, p) : carryBoxSwatches(p, s)', 'changedAt(s) > changedAt(p) ? s : carryBoxSwatches(p, s)', /^A3/],
  ['a delete is lost (the union takes the older live copy)', 'store/inkSwatches.ts', '(s.at === had.at && s.gone && !had.gone)', '(s.at === had.at && !s.gone && had.gone)', /^B2/],
  ['the carry changes the winner\'s other fields', 'store/carrySwatches.ts', "winner.docSettings = { ...(winner.docSettings ?? {}), swatches: merged } as Project['docSettings'];", "winner.docSettings = { ...(winner.docSettings ?? {}), swatches: merged } as Project['docSettings']; winner.title = (other as Project).title;", /^C1/],
  ['the carry moves the box\'s own time', 'store/carrySwatches.ts', 'return merged ? { ...winner, inkSwatches: merged } : winner;', "return merged ? { ...winner, inkSwatches: merged, updatedAt: new Date().toISOString() } : winner;", /^C3/],
  ['a box with nothing on the other side is copied instead of returned', 'store/carrySwatches.ts', 'return merged ? { ...winner, inkSwatches: merged } : winner;', 'return { ...winner, inkSwatches: merged ?? winner.inkSwatches };', /^C3/],
  ['the carry reports a change when there is none', 'store/carrySwatches.ts', 'return JSON.stringify(merged) === JSON.stringify(mine) ? null : merged;', 'return merged;', /^D2|^A4/],
];

let failed = 0, total = 0;
const report = (name, pass, detail) => { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail)}]`}`); };
for (const [name, pass, detail] of await checks(null)) report(name, pass, detail);
for (const [name, pass, detail] of wiring()) report(name, pass, detail);
for (const [what, file, from, to, expect] of MUTANTS) {
  total += 1;
  const text = read(...file.split('/')) ?? '';
  const count = text.split(from).length - 1;
  let landed = count === 1, red = false;
  if (landed) {
    const res = await checks((p, t) => (p.endsWith('/src/' + file) ? t.replace(from, () => to) : t));
    red = res.some(([name, pass]) => !pass && expect.test(name));
  }
  const pass = landed && red;
  if (!pass) failed += 1;
  console.log(`${pass ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}${landed ? '' : '  [the text did not match exactly once]'}`);
}
console.log(`\nINK-SWATCHES-SYNC-UNIT-DEC21 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
