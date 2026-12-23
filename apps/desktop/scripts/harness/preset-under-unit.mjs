// A PRESET DEALT ONTO A BOARD SHE IS USING GOES UNDER HER CARDS (PRESETS-B; Fable, Dec 23, 11:30 am: "it lands at the top left, on top of them... the whole set goes under the lowest of them, as a person's + does; on an empty
// Board nothing changes"). Browserless: the real deck engine and every preset in the app, bundled with a stand-in for the browser's storage.
//   P1  an empty Board: every Card stands exactly where its preset puts it
//   P2  a Board with Cards: the whole set stands under the lowest of hers, across unchanged, its own shape unchanged
//   P3  what is not a Card of hers (a Card in the Trash, a link line, a kind's definition) pushes nothing down
//   P4  her ink counts as hers, an eraser stroke does not
//   P5  a preset with link lines: they still join its own Cards, and the set moves as one
//   P6  every preset in the app, dealt onto a Board with one Card: none of its Cards meets hers
//
// Run:  node apps/desktop/scripts/harness/preset-under-unit.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const J = (v) => JSON.stringify(v);
const WANT = 6;

const map = new Map();
globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/' };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: false }, configurable: true, writable: true });
globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
globalThis.fetch = async () => { throw new TypeError('offline'); };

const res = await build({
  stdin: { contents: ["export { materializeDeck } from './decks/engine';", "export { DECKS } from './decks/library';"].join('\n'), resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
});
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const GAP = 0.08;
const T = '2026-04-01T00:00:00.000Z';
const near = (a, b) => Math.abs(a - b) < 1e-9;
const card = (id, y, h = 0.1, extra = {}) => ({ id, kind: 'text', x: 0.1, y, w: 0.2, h, z: 1, text: id, updatedAt: T, ...extra });
const run = (label, fn) => { try { const [pass, detail] = fn(); ok(label, pass, detail); } catch (e) { ok(label, false, `threw: ${e && e.message}`); } };
const deckOf = (id) => m.DECKS.find((d) => d.id === id);
const answersOf = (deck) => Object.fromEntries((deck.questions ?? []).filter((q) => q.options?.length).map((q) => [q.id, q.options[0].id]));
const placed = (deal) => deal.boxes.filter((b) => b.kind !== 'connection' && b.kind !== 'board-meta');
const deal = (id, boxes, strokes) => { const d = deckOf(id); return m.materializeDeck(d, answersOf(d), boxes, strokes); };
const spot = (cards) => cards.map((c) => [c.x, c.y, c.w, c.h]);
const topOf = (cards) => Math.min(...cards.map((c) => c.y));

run('P1: an empty Board - every Card where its preset puts it', () => {
  const d = deckOf('timeline');
  const spec = d.deal(answersOf(d)).map((s) => [s.x, s.y, s.w, s.h]);
  const got = spot(placed(deal('timeline', [])));
  return [spec.length > 0 && J(got) === J(spec), J([got, spec])];
});
run('P2: a Board with Cards - the set goes under the lowest of hers, across and shape unchanged', () => {
  const bare = placed(deal('timeline', []));
  const got = placed(deal('timeline', [card('low', 0.6, 0.2), card('high', 0.1)]));
  const down = got[0].y - bare[0].y;
  return [near(topOf(got), 0.8 + GAP) && got.every((c, i) => near(c.x, bare[i].x) && near(c.y - bare[i].y, down) && near(c.w, bare[i].w) && near(c.h, bare[i].h)), J([topOf(got), spot(got)])];
});
run('P3: a Card in the Trash, a link line and a kind definition push nothing down', () => {
  const notHers = [card('gone', 3, 0.1, { deletedAt: T }), { id: 'l', kind: 'connection', x: 0, y: 4, w: 0, h: 1, z: 1, connA: 'a', connB: 'b' }, { id: 'k', kind: 'connection', x: 0, y: 5, w: 0, h: 1, z: 1, cardKindDef: { id: 'x', name: 'X', fields: [], updatedAt: T } }];
  const bare = spot(placed(deal('timeline', [])));
  const got = spot(placed(deal('timeline', notHers)));
  return [J(got) === J(bare), J(got)];
});
run('P4: her ink counts, an eraser stroke does not', () => {
  const ink = [{ points: [{ x: 0.2, y: 1.2 }, { x: 0.3, y: 1.1 }] }];
  const rubbed = [{ eraser: true, points: [{ x: 0.2, y: 2.5 }] }];
  const got = placed(deal('timeline', [], [...ink, ...rubbed]));
  const only = spot(placed(deal('timeline', [], rubbed)));
  return [near(topOf(got), 1.2 + GAP) && J(only) === J(spot(placed(deal('timeline', [])))), J([topOf(got), only])];
});
run('P5: a preset with link lines - they join its own Cards and the set moves as one', () => {
  const out = deal('relationship-map', [card('mine', 0.4, 0.2)]);
  const cards = placed(out);
  const ids = new Set(cards.map((c) => c.id));
  const lines = out.boxes.filter((b) => b.kind === 'connection' && (b.connA || b.connB));
  return [lines.length > 0 && lines.every((l) => ids.has(l.connA) && ids.has(l.connB)) && near(topOf(cards), 0.6 + GAP), J([lines.length, topOf(cards)])];
});
run('P6: every preset in the app, dealt onto a Board with one Card, meets it nowhere', () => {
  const hers = card('mine', 0.02, 0.2);
  const bad = [];
  let dealt = 0;
  for (const d of m.DECKS) {
    const cards = placed(m.materializeDeck(d, answersOf(d), [hers]));
    if (cards.length) dealt += 1;
    if (cards.some((c) => c.y < hers.y + hers.h + GAP - 1e-9)) bad.push(d.id);
  }
  return [dealt > 15 && bad.length === 0, J({ dealt, bad })];
});

const failed = checks.filter((c) => !c.pass).length;
if (checks.length !== WANT) console.log(`FAIL  ran ${checks.length} of ${WANT} checks`);
const good = failed === 0 && checks.length === WANT;
console.log(`\nPRESET-UNDER-UNIT VERIFY: ${good ? `PASS (${checks.length} checks)` : `FAIL - ${failed}/${checks.length} failed`}`);
process.exit(good ? 0 : 1);
