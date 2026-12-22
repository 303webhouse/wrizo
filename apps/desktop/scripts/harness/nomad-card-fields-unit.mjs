// nomad-card-fields-unit.mjs - N3, THE TWO FIELDS (Nick, Dec 19, 12:54 pm: yes to saving a Card's shape and its turn with the Card; Fable, Dec 20, 7:33 am: `cardShape` and `cardTurn` on the Card, absent means today's
// Card, unknown values kept, Copy To keeps both, "`own-merge`'s kind of unit for the two fields surviving `mergeBoxLists` both ways"; Fable, Dec 22, 12:05 pm: presets keep both, as they keep colour).
// BROWSERLESS: the real files bundled with esbuild (store/cardShape.ts, store/boxTombstones.ts, store/boardPreset.ts, store/persistence). No browser, no box turn.
//   F0  premise: the bundle loads and holds the files read below
//   F1  read: the four shapes read as themselves and anything else as none; a turn reads as whole degrees from -179 to 180, and anything that is not a number as 0
//   F2  a shape chosen is written with the Card's own time; None removes the key; the shape it already has writes nothing; no other Card and no other field moves
//   F3  a turn is written in whole degrees with the Card's own time, once round comes back to where it was, 0 removes the key; the turn it already has writes nothing
//   F4  the merge, both ways: the newer Card brings its shape and its turn whichever side wins the entry; a newer Card with neither takes both away, whichever side wins
//   F5  a shape and a turn this build does not know come back value for value through the merge, the save boundary, Trash and restore, and a turn written over an unknown shape leaves the shape
//   F6  Copy To another Board keeps both, an unknown shape too; a plain Card's copy has neither key
//   F7  a preset keeps both and gives them to the Board it makes; a plain Card has neither key in the preset or on that Board
//   F8  nothing given to the writers was changed
//   G1  (Fable, Dec 22, 12:05 pm: "Outside Nomad a turned Card is drawn plain, so it must measure plain") in Machina, Arbor and Flux a turned, shaped Card has today's box, corners, foot and room, to the last digit
//   G2  in Nomad a Card nobody turned or shaped has today's box, corners, foot and room, to the last digit
//   G3  in Nomad a Card a quarter turned stands in the box the other way up, round the same centre; its room holds both that and its plain box, and its foot is the lower of the two
//   G4  a Card moved back onto the Board moves only as far as it must, and one that stands inside is the same object
//   G5  a turned Card at a new size keeps the corner across from its handle where it was
//   M1-M5 mutants of the real files, each caught by its own line
// Run: node scripts/harness/nomad-card-fields-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const J = (v) => JSON.stringify(v);
const EXPECTED = 19;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(detail).slice(0, 900)}]`}`); };
const tried = (fn) => { try { return fn(); } catch (e) { return { threw: String((e && e.message) || e) }; } };

let theme = 'machina';
globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: (k) => (k === 'data-theme' ? theme : null), hasAttribute: () => false } };
globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/' };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128' }, configurable: true, writable: true });

const HAS = fs.existsSync(path.join(SRC, 'store', 'cardShape.ts'));
let nonce = 0;
// `mutant`: { file, was, now } - one edit of a real file, to show a line can fail
async function load(mutant) {
  const plugins = mutant ? [{ name: 'mutant', setup(b) { b.onLoad({ filter: new RegExp(`${mutant.file}\\.ts$`) }, (a) => {
    const src = fs.readFileSync(a.path, 'utf8').replace(/\r\n/g, '\n');
    if (src.split(mutant.was).length !== 2) throw new Error(`the mutant did not land once: ${mutant.was}`);
    return { contents: src.replace(mutant.was, () => mutant.now), loader: 'ts' };
  }); } }] : [];
  const res = await build({
    stdin: { contents: ["export * from './store/persistence';", "export * from './store/boxTombstones';", "export * from './store/boardPreset';", ...(HAS ? ["export * from './store/cardShape';"] : [])].join('\n'), resolveDir: SRC, loader: 'ts' },
    plugins, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
  });
  const map = new Map();
  globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
  nonce += 1;
  return import('data:text/javascript;base64,' + Buffer.from(`export const __n = ${nonce};\n` + res.outputFiles[0].text).toString('base64'));
}

const T0 = '2026-12-22T10:00:00.000Z', T1 = '2026-12-22T10:01:00.000Z', T2 = '2026-12-22T10:02:00.000Z';
const card = (id, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: `words of ${id}`, updatedAt: T0, ...extra });
const none = (b) => !!b && !('cardShape' in b) && !('cardTurn' in b);
const by = (list, id) => (Array.isArray(list) ? list.find((b) => b.id === id) : undefined);

const m = await load();
ok('F0 premise: the bundle loads, with store/cardShape.ts, the merge, the preset and Copy To in it', HAS && ['mergeBoxLists', 'carryHiddenOnSave', 'tombstone', 'restoreBox', 'shapeFromBoard', 'boardFromShape', 'copyCardToBoard', 'cardShapeOf', 'cardTurnOf', 'withCardShape', 'withCardTurn'].every((k) => typeof m[k] === 'function'), J({ HAS }));

const reads = tried(() => ({
  shapes: ['square', 'circle', 'triangle', 'hexagon', 'zz-star', '', 7, null, undefined].map((s) => m.cardShapeOf(card('a', s === undefined ? {} : { cardShape: s }))),
  turns: [undefined, 0, 12, -12, 12.4, 180, -180, 181, 359, 720, -725, 'x', null, NaN, Infinity].map((d) => m.cardTurnOf(card('a', d === undefined ? {} : { cardTurn: d }))),
}));
ok('F1 the four shapes read as themselves, anything else as none; a turn reads as whole degrees from -179 to 180, anything that is not a number as 0',
  J(reads) === J({ shapes: ['square', 'circle', 'triangle', 'hexagon', null, null, null, null, null], turns: [0, 0, 12, -12, 12, 180, 180, -179, -1, 0, -5, 0, 0, 0, 0] }), J(reads));

const list = [card('a'), card('b', { cardShape: 'circle', cardTurn: 8, color: 'c' }), card('c', { cardShape: 'zz-star', cardTurn: 'zz' })];
const before = J(list);
const f2 = tried(() => ({
  set: by(m.withCardShape(list, 'a', 'triangle', T1), 'a'), swap: by(m.withCardShape(list, 'b', 'square', T1), 'b'), gone: by(m.withCardShape(list, 'b', null, T1), 'b'),
  same: m.withCardShape(list, 'b', 'circle', T1) === list, plain: m.withCardShape(list, 'a', null, T1) === list, others: J(m.withCardShape(list, 'a', 'triangle', T1).slice(1)) === J(list.slice(1)),
}));
ok('F2 a shape is written with the Card\'s own time; None removes the key; the shape it has writes nothing; nothing else moves',
  J(f2.set) === J({ ...list[0], updatedAt: T1, cardShape: 'triangle' }) && f2.swap?.cardShape === 'square' && f2.swap?.cardTurn === 8 && f2.swap?.color === 'c' && !!f2.gone && !('cardShape' in f2.gone) && f2.gone.cardTurn === 8 && f2.gone.updatedAt === T1 && f2.same && f2.plain && f2.others, J(f2));
const f3 = tried(() => ({
  set: by(m.withCardTurn(list, 'a', 12.4, T1), 'a'), round: by(m.withCardTurn(list, 'a', 350, T1), 'a')?.cardTurn, gone: by(m.withCardTurn(list, 'b', 0, T1), 'b'), full: by(m.withCardTurn(list, 'b', 360, T1), 'b'),
  same: m.withCardTurn(list, 'b', 8, T1) === list, plain: m.withCardTurn(list, 'a', 0, T1) === list, others: J(m.withCardTurn(list, 'a', 12, T1).slice(1)) === J(list.slice(1)),
}));
ok('F3 a turn is written in whole degrees with the Card\'s own time; 0, and once round, remove the key; the turn it has writes nothing; nothing else moves',
  J(f3.set) === J({ ...list[0], updatedAt: T1, cardTurn: 12 }) && f3.round === -10 && !!f3.gone && !('cardTurn' in f3.gone) && f3.gone.cardShape === 'circle' && f3.gone.updatedAt === T1 && !!f3.full && !('cardTurn' in f3.full) && f3.same && f3.plain && f3.others, J(f3));

const old = [card('a', { cardShape: 'square' })], turned = [card('a', { cardShape: 'hexagon', cardTurn: 12, updatedAt: T1 })], bare = [card('a', { updatedAt: T2 })];
const f4 = [m.mergeBoxLists(old, turned)[0], m.mergeBoxLists(turned, old)[0]], f4b = [m.mergeBoxLists(bare, turned)[0], m.mergeBoxLists(turned, bare)[0]];
ok('F4 the merge, both ways: the newer Card brings its shape and turn whichever side wins the entry; a newer Card with neither takes both away',
  f4.every((b) => b.cardShape === 'hexagon' && b.cardTurn === 12) && f4b.every(none), J({ f4, f4b }));

const odd = card('o', { cardShape: 'zz-star', cardTurn: { by: 'zz' }, updatedAt: T1 });
const kept = (b) => !!b && b.cardShape === 'zz-star' && J(b.cardTurn) === J({ by: 'zz' });
const f5 = tried(() => ({
  merge: [m.mergeBoxLists([card('o')], [odd])[0], m.mergeBoxLists([odd], [card('o')])[0]].every(kept), save: kept(m.carryHiddenOnSave([odd], [odd], T2)[0]), trash: kept(m.tombstone(odd, T2)), back: kept(m.restoreBox(m.tombstone(odd, T1), T2)),
  over: by(m.withCardTurn(list, 'c', 15, T1), 'c'),
}));
ok('F5 a shape and a turn this build does not know come back value for value; a turn written over an unknown shape leaves the shape', f5.merge && f5.save && f5.trash && f5.back && f5.over?.cardShape === 'zz-star' && f5.over?.cardTurn === 15, J(f5));

const copies = (mod) => tried(() => {
  const board = (id, boxes) => { const e = { id, text: id, projectId: null, pageType: 'board', boxes, source: 'page', createdAt: T0, updatedAt: T0 }; mod.saveJournalEntry(e); return e; };
  const src = board('from', [card('s', { cardShape: 'circle', cardTurn: -20 }), card('u', { cardShape: 'zz-star' }), card('p')]);
  const dst = board('to', []);
  const out = ['s', 'u', 'p'].map((id) => mod.copyCardToBoard(src.id, id, dst.id));
  const stored = (mod.getJournalEntry(dst.id)?.boxes ?? []).filter((b) => b.kind === 'text');
  try { mod.flushNow(); } catch { /* nothing to write */ }
  return { out, stored };
});
const f6 = copies(m);
ok('F6 Copy To keeps both, an unknown shape too; a plain Card\'s copy has neither key', f6.stored?.length === 3 && f6.stored[0].cardShape === 'circle' && f6.stored[0].cardTurn === -20 && f6.stored[1].cardShape === 'zz-star' && !('cardTurn' in f6.stored[1]) && none(f6.stored[2]), J(f6));

let n = 0;
const preset = (mod) => tried(() => { const shape = mod.shapeFromBoard([card('s', { cardShape: 'triangle', cardTurn: 30 }), card('p', { y: 0.5 })], new Set()); return { shape: shape.cards, made: mod.boardFromShape(shape, () => `new-${n += 1}`, T1).filter((b) => b.kind === 'text') }; });
const f7 = preset(m);
ok('F7 a preset keeps both and gives them to the Board it makes; a plain Card has neither key', f7.shape?.length === 2 && f7.shape[0].cardShape === 'triangle' && f7.shape[0].cardTurn === 30 && none(f7.shape[1]) && f7.made?.length === 2 && f7.made[0].cardShape === 'triangle' && f7.made[0].cardTurn === 30 && none(f7.made[1]), J(f7));
ok('F8 nothing given to the writers was changed', J(list) === before);

const near = (a, b) => Math.abs(a - b) < 1e-9;
const box4 = (b) => J([{ x: b.x, y: b.y }, { x: b.x + b.w, y: b.y }, { x: b.x + b.w, y: b.y + b.h }, { x: b.x, y: b.y + b.h }]);
const isPlain = (mod, b) => { const own = J({ x: b.x, y: b.y, w: b.w, h: b.h }); return J(mod.outerBox(b)) === own && J(mod.roomOf(b)) === own && J(mod.turnedCorners(b)) === box4(b) && mod.lowestEdge(b) === b.y + b.h && mod.drawnTurn(b) === 0 && mod.drawnShape(b) === null; };
const odd1 = card('t', { x: 0.317, y: 0.291, w: 0.171, h: 0.163, cardShape: 'hexagon', cardTurn: 30 });
const g1 = (mod) => ['machina', 'plateau', 'flux'].map((id) => { theme = id; try { return isPlain(mod, odd1); } finally { theme = 'machina'; } });
const g1r = tried(() => g1(m)); ok('G1 in Machina, Arbor and Flux a turned, shaped Card measures as its plain box, to the last digit', Array.isArray(g1r) && g1r.every(Boolean), J(g1r));
theme = 'nomad';
const g2 = tried(() => [card('p', { x: 0.317, y: 0.291, w: 0.171, h: 0.163 }), card('p', { cardShape: 'zz-star' }), card('p', { cardTurn: 0 })].map((b) => isPlain(m, b)));
ok('G2 in Nomad a Card nobody turned or shaped measures as its plain box, to the last digit', Array.isArray(g2) && g2.every(Boolean), J(g2));
const q = card('q', { x: 0.3, y: 0.3, w: 0.4, h: 0.1, cardTurn: 90 }), g3 = tried(() => ({ o: m.outerBox(q), r: m.roomOf(q), low: m.lowestEdge(q) }));
ok('G3 in Nomad a quarter turn stands the box the other way up round its centre; its room holds both, its foot is the lower', !!g3.o && near(g3.o.x, 0.45) && near(g3.o.y, 0.15) && near(g3.o.w, 0.1) && near(g3.o.h, 0.4) && near(g3.r.x, 0.3) && near(g3.r.y, 0.15) && near(g3.r.w, 0.4) && near(g3.r.h, 0.4) && near(g3.low, 0.55), J(g3));
const g4 = tried(() => ({ up: m.keptOnBoard(card('k', { x: 0.3, y: 0.02, w: 0.4, h: 0.1, cardTurn: 90 }), 3), right: m.keptOnBoard(card('k', { x: 0.7, y: 0.5, w: 0.4, h: 0.1 }), 3), same: m.keptOnBoard(q, 3) === q }));
ok('G4 a Card moved back onto the Board moves only as far as it must; one inside is the same object', !!g4.up && near(g4.up.y, 0.15) && g4.up.x === 0.3 && near(g4.right.x, 0.6) && g4.right.y === 0.5 && g4.same, J(g4));
const g5 = tried(() => { const was = card('s', { x: 0.3, y: 0.3, w: 0.2, h: 0.1, cardTurn: 25 }), grown = m.holdCorner(was, { ...was, w: 0.3, h: 0.14 }); return { a: m.pointOn(was, [0, 0]), z: m.pointOn(grown, [0, 0]), moved: grown.x !== was.x }; });
ok('G5 a turned Card at a new size keeps the corner across from its handle where it was', !!g5.a && near(g5.a.x, g5.z.x) && near(g5.a.y, g5.z.y) && g5.moved, J(g5));
theme = 'machina';

const mutant = async (name, spec, caught) => { let hit = false, why = ''; try { hit = caught(await load(spec)); } catch (e) { why = String((e && e.message) || e); } ok(name, hit, why || 'not caught'); };
await mutant('M1 a turn that is not stamped is caught by F3 (LANDED)', { file: 'cardShape', was: '{ ...rest, updatedAt: now, cardTurn: next }', now: '{ ...rest, cardTurn: next }' }, (x) => by(x.withCardTurn(list, 'a', 12, T1), 'a').updatedAt === T0);
await mutant('M2 None that keeps an empty key is caught by F2 (LANDED)', { file: 'cardShape', was: 'if (shape === null) return { ...rest, updatedAt: now };', now: 'if (shape === null) return { ...rest, updatedAt: now, cardShape: undefined };' }, (x) => 'cardShape' in by(x.withCardShape(list, 'b', null, T1), 'b'));
await mutant('M3 a Copy To that drops them is caught by F6 (LANDED)', { file: 'pins', was: '...keptShape(box),', now: '' }, (x) => { const r = copies(x); return r.stored?.length === 3 && none(r.stored[0]); });
await mutant('M4 a preset that drops them is caught by F7 (LANDED)', { file: 'boardPreset', was: '...keptShape(card),', now: '' }, (x) => { const r = preset(x); return r.shape?.length === 2 && none(r.shape[0]); });
await mutant('M5 a turn measured in every theme is caught by G1 (LANDED)', { file: 'cardShape', was: 'b.cardTurn !== undefined && canTurn(b) && isNomad() ? cardTurnOf(b) : 0', now: 'b.cardTurn !== undefined && canTurn(b) ? cardTurnOf(b) : 0' }, (x) => g1(x).some((v) => !v));

const failed = checks.filter((c) => !c.pass);
console.log(failed.length === 0 && checks.length === EXPECTED ? `\nNOMAD-CARD-FIELDS-UNIT VERIFY: PASS (${checks.length} checks)` : `\nNOMAD-CARD-FIELDS-UNIT VERIFY: FAIL - ${failed.length} of ${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} lines)`}`);
process.exit(failed.length === 0 && checks.length === EXPECTED ? 0 : 1);
