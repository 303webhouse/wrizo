// THE FIELD A BUILD DOES NOT KNOW (build step 4's open line: a Board's kind is a new value of `boardKind`, a Plan row may carry one new mark `layer`; an older copy meets both). Fable, Dec 7, 5:54 am:
// "a box carrying a field this build does not know goes through every writer the five slices would touch, and comes back with the field. Report which writers keep it and which drop it."
// BROWSERLESS: no browser, no box turn. The real source files are transpiled and run, with their own relative imports resolved from src/ (planOps, boardStructure, boxTombstones, boardKind, textMarks,
// outlineRow, markRuns import nothing that needs the app). A fixture board carries: a board-meta box with a kind this build has never heard of (`boardKind: 'zz-kind'`) and a field of its own, and three Plan
// rows each with an unknown `layer`, `ask` and `zzField`. Every writer is run on it and the unknown fields are read back, value for value.
//   WRITERS   rename, move, indent, outdent, drag-place, put the shape back, stamp, add a row, home view set and cleared, send to Trash, restore, the save boundary (carryHiddenOnSave, plain and as a restore),
//             the sync merge (mergeBoxLists, both sides winning), the live view
//   PURGE     a permanent delete leaves an id-only marker: it DROPS by design (it holds no words); asserted so a change to it is seen
//   SERVER    the server writes a board's boxes whole (the source line is read), with no per-box field list
//   NOT COVERED (said in the verdict's detail): BoardEditor's own card writers (move, resize, text in the Open view), which need the app
// Each law has a mutant (a writer made to copy only the fields it knows) that must LAND and turn that law's check red.
// Run: node scripts/harness/unknown-field-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../src');
const lf = (s) => s.split('\r\n').join('\n');
const J = (v) => JSON.stringify(v);

// a loader of the real files: `over` maps a src-relative path to a function that edits its source (a mutant)
function loader(over = {}) {
  const mods = new Map();
  const resolve = (from, spec) => {
    const base = path.resolve(path.dirname(from), spec);
    for (const c of [base + '.ts', base + '.tsx', path.join(base, 'index.ts')]) if (fs.existsSync(c)) return c;
    throw new Error('unresolved import ' + spec + ' from ' + from);
  };
  const load = (abs) => {
    if (mods.has(abs)) return mods.get(abs).exports;
    let src = lf(fs.readFileSync(abs, 'utf8'));
    const rel = path.relative(SRC_DIR, abs).split(path.sep).join('/');
    const landed = { n: 0 };
    if (over[rel]) { const next = over[rel](src); landed.n = next === src ? 0 : 1; src = next; mods.set(abs + '#landed', landed); }
    const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
    const m = { exports: {} };
    mods.set(abs, m);
    new Function('require', 'module', 'exports', out)((spec) => {
      if (!spec.startsWith('.')) throw new Error('unstubbed import ' + spec + ' in ' + rel);
      return load(resolve(abs, spec));
    }, m, m.exports);
    return m.exports;
  };
  return { get: (rel) => load(path.join(SRC_DIR, rel)), landed: (rel) => (mods.get(path.join(SRC_DIR, rel) + '#landed') || { n: 0 }).n === 1 };
}

let n = 0, bad = 0;
const results = [];
function ok(label, pass, detail = '') { n += 1; if (!pass) bad += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}${detail ? '  [' + detail + ']' : ''}`); }

// ---------------------------------------------------------------- the fixture
const CARD_FIELDS = { layer: 'zz-set', ask: 'Who knew?', zzField: { deep: [1, 2, { x: 'y' }] } };
const META_FIELDS = { boardKind: 'zz-kind', zzMeta: 'm', homeView: 'open' };
const card = (id, seq, text) => ({ id, kind: 'text', x: 0.05, y: 0.05 + seq * 0.15, w: 0.3, h: 0.12, z: seq + 1, text, seq, updatedAt: '2026-01-01T00:00:00.000Z', ...CARD_FIELDS });
const meta = () => ({ id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: '2026-01-01T00:00:00.000Z', ...META_FIELDS });
const fixture = () => [meta(), card('a', 0, 'Alpha'), card('b', 1, 'Bravo'), card('c', 2, 'Charlie')];
const NEW_ID = () => 'new-1';
const NOW = '2026-02-02T00:00:00.000Z';

// does this box (by id) still carry every unknown field it began with, value for value?
const hasFields = (boxes, id, fields) => { const b = (boxes || []).find((x) => x.id === id); return !!b && Object.keys(fields).every((k) => J(b[k]) === J(fields[k])); };
const allCardsKeep = (boxes) => ['a', 'b', 'c'].every((id) => hasFields(boxes, id, CARD_FIELDS));
const metaKeeps = (boxes) => hasFields(boxes, 'meta', { boardKind: 'zz-kind', zzMeta: 'm' });

// ---------------------------------------------------------------- the laws: each takes a loader and answers { keeps, detail }
const LAWS = [
  ['W1 rename a row', (L) => { const r = L.get('reorg/backMenu/planOps.ts').renamePlanRow(fixture(), 'b', 'Bravo renamed'); const b = r && r.find((x) => x.id === 'b'); return { keeps: !!r && allCardsKeep(r) && /renamed/.test(b.text) }; }],
  ['W2 move a row down', (L) => { const r = L.get('reorg/backMenu/planOps.ts').movePlanRow(fixture(), 'a', 1); return { keeps: allCardsKeep(r) && r !== undefined }; }],
  ['W3 indent a row under the one above', (L) => { const r = L.get('reorg/backMenu/planOps.ts').indentPlanRow(fixture(), 'b'); return { keeps: allCardsKeep(r) && r.find((x) => x.id === 'b').parentId === 'a' }; }],
  ['W4 outdent it again', (L) => { const P = L.get('reorg/backMenu/planOps.ts'); const r = P.outdentPlanRow(P.indentPlanRow(fixture(), 'b'), 'b'); return { keeps: allCardsKeep(r) && !r.find((x) => x.id === 'b').parentId }; }],
  ['W5 drag a row before another', (L) => { const r = L.get('reorg/backMenu/planOps.ts').placePlanRow(fixture(), 'c', 'a', false); return { keeps: allCardsKeep(r) && r.find((x) => x.id === 'c').seq !== 2 }; }],
  ['W6 put the shape back (a move\'s Undo)', (L) => { const P = L.get('reorg/backMenu/planOps.ts'); const before = P.planShape(fixture()); const moved = P.indentPlanRow(fixture(), 'b'); const r = P.withPlanShape(moved, before); return { keeps: allCardsKeep(r) && !r.find((x) => x.id === 'b').parentId }; }],
  ['W7 stamp what changed', (L) => { const P = L.get('reorg/backMenu/planOps.ts'); const before = fixture(); const after = before.map((b) => (b.id === 'a' ? { ...b, text: 'Alpha 2' } : b)); const r = P.stamped(before, after); return { keeps: allCardsKeep(r) && r.find((x) => x.id === 'a').updatedAt !== '2026-01-01T00:00:00.000Z' }; }],
  ['W8 add a row (the rows already there)', (L) => { const r = L.get('reorg/backMenu/planOps.ts').addPlanRow(fixture(), 'Delta', NEW_ID); return { keeps: allCardsKeep(r) && metaKeeps(r) && r.some((x) => x.id === 'new-1') }; }],
  ['W9 set the home view (a kind\'s writer)', (L) => { const r = L.get('store/boardKind.ts').withHomeView(fixture(), 'walk', NEW_ID); return { keeps: metaKeeps(r) && r.find((x) => x.id === 'meta').homeView === 'walk' && allCardsKeep(r) }; }],
  ['W10 clear the home view', (L) => { const r = L.get('store/boardKind.ts').withHomeView(fixture(), null, NEW_ID); return { keeps: metaKeeps(r) && r.find((x) => x.id === 'meta').homeView === undefined && allCardsKeep(r) }; }],
  ['W11 send a card to the Trash, then restore it', (L) => { const T = L.get('store/boxTombstones.ts'); const t = T.tombstone(fixture()[1], NOW); const r = T.restoreBox(t, NOW); return { keeps: hasFields([t], 'a', CARD_FIELDS) && hasFields([r], 'a', CARD_FIELDS) && !!t.deletedAt && !r.deletedAt }; }],
  ['W12 the save boundary, plain', (L) => { const T = L.get('store/boxTombstones.ts'); const cur = fixture(); const inc = T.liveBoxes(cur).map((b) => (b.id === 'a' ? { ...b, text: 'Alpha 3' } : b)); const r = T.carryHiddenOnSave(cur, inc, NOW); return { keeps: allCardsKeep(r) && metaKeeps(r) }; }],
  ['W13 the save boundary, a stale view of a Trashed card, and a restore', (L) => { const T = L.get('store/boxTombstones.ts'); const cur = fixture().map((b) => (b.id === 'a' ? T.tombstone(b, NOW) : b)); const stale = fixture(); const kept = T.carryHiddenOnSave(cur, stale, NOW); const back = T.carryHiddenOnSave(cur, stale, NOW, new Set(['a'])); return { keeps: allCardsKeep(kept) && allCardsKeep(back) && !back.find((x) => x.id === 'a').deletedAt }; }],
  ['W14 the sync merge, either side winning', (L) => { const T = L.get('store/boxTombstones.ts'); const newer = fixture().map((b) => (b.id === 'b' ? { ...b, text: 'Bravo remote', updatedAt: '2026-03-03T00:00:00.000Z' } : b)); const older = fixture(); const m1 = T.mergeBoxLists(newer, older), m2 = T.mergeBoxLists(older, newer); return { keeps: allCardsKeep(m1) && allCardsKeep(m2) && metaKeeps(m1) && metaKeeps(m2) && m1.find((x) => x.id === 'b').text === 'Bravo remote' && m2.find((x) => x.id === 'b').text === 'Bravo remote' }; }],
  ['W15 the live view', (L) => { const r = L.get('store/boxTombstones.ts').liveBoxes(fixture()); return { keeps: allCardsKeep(r) && metaKeeps(r) && r.length === 4 }; }],
];

// ---------------------------------------------------------------- run them on the real files
const real = loader();
for (const [label, run] of LAWS) {
  let keeps = false, detail = '';
  try { const r = run(real); keeps = r.keeps; } catch (e) { detail = 'threw: ' + String(e && e.message).slice(0, 160); }
  results.push([label, keeps]);
  ok(`${label}: the unknown fields come back, value for value`, keeps, detail);
}

// PURGE: by design it drops (an id-only marker); asserted as a fact so a change is seen
{
  const T = real.get('store/boxTombstones.ts');
  const p = T.purgeMarker(fixture()[1], NOW);
  const dropped = Object.keys(CARD_FIELDS).every((k) => p[k] === undefined) && p.purgedAt === NOW && p.text === undefined;
  ok('W16 a permanent delete leaves an id-only marker: it DROPS the fields, by design (it holds no words)', dropped, J(p));
  // and an older copy's merge keeps a marker final
  const m = T.mergeBoxLists(fixture(), [p, ...fixture().slice(2), meta()]);
  ok('W17 a purge marker stays final in the merge (a stale copy cannot bring the card back), and the cards beside it keep their fields', !!m.find((x) => x.id === 'a' && x.purgedAt) && ['b', 'c'].every((id) => hasFields(m, id, CARD_FIELDS)), J(m.map((x) => x.id + (x.purgedAt ? ':purged' : ''))));
}

// SERVER: boxes written whole, no per-box field list
{
  const sync = (() => { try { return lf(fs.readFileSync(path.resolve(SRC_DIR, '../../server/src/sync.ts'), 'utf8')); } catch { return ''; } })();
  const whole = /JSON\.stringify\(e\.boxes \?\? null\)/.test(sync);
  const noList = !/boxes\s*\.\s*map\s*\(\s*\(?\s*\w+\s*\)?\s*=>\s*\(\s*\{\s*id\s*:/.test(sync) && !/pickBoxFields|BOX_FIELDS|allowedBoxKeys/.test(sync);
  ok('SERVER: the sync writes a board\'s `boxes` whole (JSON.stringify of the array) and names no per-box field list', sync.length > 0 && whole && noList, J({ read: sync.length > 0, whole, noList }));
}

// ---------------------------------------------------------------- mutants: a writer that copies only the fields it knows; each must LAND and turn its own law red
const lawOf = (label) => LAWS.find(([l]) => l.startsWith(label))[1];
const MUTANTS = [
  ['renamePlanRow copies only known fields', 'W1', { 'reorg/backMenu/planOps.ts': (s) => s.replace('{ ...withCardText(x, next), updatedAt: now }', '(({ id, kind, x: bx, y, w, h, z, text, seq }) => ({ id, kind, x: bx, y, w, h, z, text, seq, updatedAt: now }))(withCardText(x, next))') }],
  ['stamped copies only known fields', 'W7', { 'reorg/backMenu/planOps.ts': (s) => s.replace('{ ...b, updatedAt: now }', '(({ id, kind, x, y, w, h, z, text, seq }) => ({ id, kind, x, y, w, h, z, text, seq, updatedAt: now }))(b)') }],
  ['withHomeView rebuilds the meta box from known fields', 'W9', { 'store/boardKind.ts': (s) => s.replace(': { ...existing, homeView: view, ...stampNow() }', ': { id: existing.id, kind: existing.kind, x: 0, y: 0, w: 0, h: 0, z: 0, homeView: view, ...stampNow() }') }],
  ['tombstone copies only known fields', 'W11', { 'store/boxTombstones.ts': (s) => s.replace('({ ...b, deletedAt: now, updatedAt: now })', '(({ id, kind, x, y, w, h, z, text }) => ({ id, kind, x, y, w, h, z, text, deletedAt: now, updatedAt: now }))(b)') }],
  // OLD (parked; Dec 22: I2b rewrote the pick line to carry the other side's swatches): ['mergeBoxLists rebuilds the winning box', 'W14', { 'store/boxTombstones.ts': (s) => s.replace('out.push(changedAt(s) > changedAt(p) ? s : p);', 'out.push((({ id, kind, x, y, w, h, z, text, updatedAt }) => ({ id, kind, x, y, w, h, z, text, updatedAt }))(changedAt(s) > changedAt(p) ? s : p));') }],
  ['mergeBoxLists rebuilds the winning box', 'W14', { 'store/boxTombstones.ts': (s) => s.replace('out.push(changedAt(s) > changedAt(p) ? carryBoxSwatches(s, p) : carryBoxSwatches(p, s));', 'out.push((({ id, kind, x, y, w, h, z, text, updatedAt }) => ({ id, kind, x, y, w, h, z, text, updatedAt }))(changedAt(s) > changedAt(p) ? carryBoxSwatches(s, p) : carryBoxSwatches(p, s))));') }],
];
for (const [label, law, over] of MUTANTS) {
  const L = loader(over);
  let keeps = true, detail = '';
  try { keeps = lawOf(law)(L).keeps; } catch (e) { detail = 'threw: ' + String(e && e.message).slice(0, 120); keeps = false; }
  const files = Object.keys(over);
  const landed = files.every((f) => L.landed(f));
  ok(`MUTANT ${label}: ${law} goes red`, landed && !keeps, landed ? detail : 'the mutant did not land');
}

const keep = results.filter(([, k]) => k).map(([l]) => l.split(' ')[0]);
const drop = results.filter(([, k]) => !k).map(([l]) => l.split(' ')[0]);
console.log(`\nKEEP: ${keep.join(' ') || '(none)'}\nDROP: ${drop.join(' ') || '(none)'} (W16 permanent delete drops by design)\nNOT COVERED: BoardEditor's own card writers (move, resize, text in the Open view): they need the app.`);
console.log(bad === 0 ? `\nUNKNOWN-FIELD VERIFY: PASS (${n} checks)` : `\nUNKNOWN-FIELD VERIFY: FAIL - ${bad}/${n} failed`);
process.exit(bad === 0 ? 0 : 1);
