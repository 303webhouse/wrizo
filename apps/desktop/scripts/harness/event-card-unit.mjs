// THE EVENT CARD (PRESETS-B; Fable, Dec 23; world-room-build-brief-dec23.md tip 2; Nick's B5, yes). Browserless: the real store, deck engine and Timeline preset, bundled with a stand-in for the browser's storage.
//   E1  the Timeline preset deals Events: each with our question as its prompt, the Board given one Event kind with one field, When; dealt again, no second kind
//   E2  giving a plain Card a When makes it an Event, letter for letter; a Card of another kind is left as it is; an emptied When is no When
//   E3  the Timeline's rows carry When and, for an unanswered preset Card, the question; neighbours with one When share a line, "No When Yet" is never shared; never sorted
//   E4  a new event goes in between two others, with no When; moving one leaves its When as it was
//   E5  a copied and a moved Card keep their kind and fields, the other Board is given the kind, and the value is read back from storage letter for letter (a Person's too)
//   E6  a kind she made herself, called Event, with her own field called When: one reader, by id and then by name - the row says her When, the Board is a Timeline, and the preset dealt onto it brings no second kind
//   E7  a press on a shared When writes every event under it in one go
//
// Run:  node apps/desktop/scripts/harness/event-card-unit.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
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
const WANT = 7;

const map = new Map();
globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/' };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: false }, configurable: true, writable: true });
globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
globalThis.fetch = async () => { throw new TypeError('offline'); };

const has = (f) => fs.existsSync(path.join(SRC, f));
const res = await build({
  stdin: { contents: ["export * from './store/persistence';", "export { materializeDeck } from './decks/engine';", "export { timelineDeck } from './decks/library/timeline';", has('store/worldRoom.ts') ? "export * from './store/worldRoom';" : '', has('store/eventKind.ts') ? "export * from './store/eventKind';" : '', "export { kindsOn, rowsOfCard, withKind, withField, withCardKind, withCardValue } from './store/cardKinds';"].join('\n'), resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
});
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const T = '2026-04-01T00:00:00.000Z';
const say = (k) => ({ eventKind: 'Event', eventFieldWhen: 'When', peopleKindPerson: 'Person' }[k] ?? k);
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text, updatedAt: T, ...extra });
const run = (label, fn) => { try { const [pass, detail] = fn(); ok(label, pass, detail); } catch (e) { ok(label, false, `threw: ${e && e.message}`); } };
const cardsOf = (boxes) => boxes.filter((b) => b.kind === 'text');

run('E1: the Timeline preset deals Events, with our question as their prompt and one Event kind with When', () => {
  const first = m.materializeDeck(m.timelineDeck, { count: 'three' }, []).boxes;
  const again = m.materializeDeck(m.timelineDeck, { count: 'three' }, first).boxes;
  const kinds = m.kindsOn([...first, ...again]);
  const defs = [...first, ...again].filter((b) => b.cardKindDef);
  return [cardsOf(first).length === 3 && cardsOf(first).every((c) => c.cardKind === 'event' && !!c.prompt && c.deckStep?.deck === 'timeline') && kinds.length === 1 && defs.length === 1 && J(kinds[0].fields.map((f) => [f.id, f.type])) === J([['when', 'text']]), J([cardsOf(first).map((c) => c.cardKind), kinds.map((k) => [k.id, k.name, k.fields.length]), defs.length])];
});
run('E2: a When makes a plain Card an Event, letter for letter; another kind is left; an emptied When is none', () => {
  const start = [card('a', 'The flood'), card('p', 'Maren', { cardKind: 'person' })];
  const got = m.setWhen(start, 'a', '  Ledger 398, in the thaw ', say, T);
  const a = got.find((b) => b.id === 'a');
  const person = m.setWhen(got, 'p', '1902', say, T).find((b) => b.id === 'p');
  const none = m.setWhen(got, 'a', '   ', say, T).find((b) => b.id === 'a');
  return [a.cardKind === 'event' && a.fields.when === '  Ledger 398, in the thaw ' && m.kindsOn(got).some((k) => k.id === 'event') && person.cardKind === 'person' && !person.fields && !none.fields?.when && none.cardKind === 'event', J([a.cardKind, a.fields, person, none.fields ?? null])];
});
run('E3: rows carry When and the question; neighbours with one When share a line; never sorted', () => {
  const dealt = cardsOf(m.materializeDeck(m.timelineDeck, { count: 'three' }, []).boxes)[0];
  const boxes = [card('b', 'The war', { seq: 1, cardKind: 'event', fields: { when: '1902' } }), card('a', 'The founding', { seq: 0, cardKind: 'event', fields: { when: '1902' } }), card('c', 'The thaw', { seq: 2 }), { ...dealt, id: 'q', seq: 3 }, card('d', 'The return', { seq: 4, cardKind: 'event', fields: { when: '1902' } })];
  const rows = m.timelineRows({ id: 't', name: 't', boxes }, []);
  const lines = m.byWhen(rows).map((g) => [g.when, g.rows.map((r) => r.card)]);
  // SUCCESSOR (Fable, Dec 23, 11:30 am: "No When Yet" is never shared, each event with none has its own mark). The former line, verbatim:
  //>return [J(lines) === J([['1902', ['a', 'b']], [null, ['c', 'q']], ['1902', ['d']]]) && rows.find((r) => r.card === 'q').asks === dealt.prompt && !rows.find((r) => r.card === 'c').asks, J([lines, rows.map((r) => [r.card, r.when ?? null, r.asks ?? null])])];
  return [J(lines) === J([['1902', ['a', 'b']], [null, ['c']], [null, ['q']], ['1902', ['d']]]) && rows.find((r) => r.card === 'q').asks === dealt.prompt && !rows.find((r) => r.card === 'c').asks, J([lines, rows.map((r) => [r.card, r.when ?? null, r.asks ?? null])])];
});
run('E4: a new event goes in between two others with no When; a move leaves the When', () => {
  const boxes = [card('a', 'A', { seq: 0, cardKind: 'event', fields: { when: '1' } }), card('b', 'B', { seq: 1, cardKind: 'event', fields: { when: '2' } })];
  const added = m.withNewEvent(boxes, { after: 'a', id: 'n', say, now: T });
  const order = (bx) => m.timelineRows({ id: 't', name: 't', boxes: bx }, []).map((r) => r.card);
  const n = added.find((x) => x.id === 'n');
  const moved = m.withEventMoved(added, 'b', null);
  return [J(order(added)) === J(['a', 'n', 'b']) && n.cardKind === 'event' && !n.fields?.when && J(order(moved)) === J(['b', 'a', 'n']) && moved.find((x) => x.id === 'b').fields.when === '2' && J(order(m.withNewEvent(boxes, { after: null, id: 'f', say, now: T }))) === J(['f', 'a', 'b']), J([order(added), order(moved)])];
});
run('E5: a copied and a moved Card keep their kind and fields, the other Board is given the kind, and it reads back from storage', () => {
  const kinds = m.withCardValue(m.withCardKind(m.withField(m.withKind(m.setWhen([card('e', 'The strike'), card('p', 'Maren Oake')], 'e', 'Ledger 412 — "late"', say, T), { id: 'person', name: 'Person' }, T), 'person', { id: 'born', name: 'Born', type: 'text' }, T), 'p', 'person'), 'p', 'born', 'the flood year');
  const from = m.createJournalPage({ pageType: 'board', text: 'Timeline', boxes: kinds, source: 'page', origin: 'loose' });
  const to = m.createJournalPage({ pageType: 'board', text: 'Other', boxes: [], source: 'page', origin: 'loose' });
  const e = m.copyCardToBoard(from.id, 'e', to.id);
  const p = m.copyCardToBoard(from.id, 'p', to.id);
  m.flushNow();
  const stored = JSON.parse(map.get('writer-studio-journal-entries')).find((x) => x.id === to.id);
  const got = (id) => stored.boxes.find((b) => b.id === id);
  const defs = m.kindsOn(stored.boxes).map((k) => [k.id, k.fields.map((f) => f.id)]).sort();
  const shown = m.rowsOfCard(stored.boxes, got(p.id)).map((r) => [r.name, r.value]);
  return [got(e.id).cardKind === 'event' && got(e.id).fields.when === 'Ledger 412 — "late"' && got(p.id).cardKind === 'person' && got(p.id).fields.born === 'the flood year' && J(defs) === J([['event', ['when']], ['person', ['born']]]) && J(shown) === J([['Born', 'the flood year']]), J([got(e.id).cardKind, got(e.id).fields ?? null, got(p.id).cardKind ?? null, defs, shown])];
});

const hers = () => m.withCardValue(m.withCardKind(m.withField(m.withKind([card('a', 'The flood')], { id: 'k9', name: 'Event' }, T), 'k9', { id: 'f9', name: 'When', type: 'text' }, T), 'a', 'k9'), 'a', 'f9', 'Ledger 371');
run('E6: her own kind called Event, with her own When, is read and dealt onto', () => {
  const b = { id: 'x', name: 'Chronicle', boxes: hers() };
  const row = m.timelineRows(b, [b])[0];
  const set = m.setWhen(b.boxes, 'a', 'Ledger 372', say, T);
  const after = m.timelineRows({ ...b, boxes: set }, [])[0];
  const timeline = m.worldBoards([b], 'Timeline').timeline.board;
  const dealtOn = m.materializeDeck(m.timelineDeck, { count: 'three' }, b.boxes).boxes;
  return [row.when === 'Ledger 371' && after.when === 'Ledger 372' && set.find((x) => x.id === 'a').fields.f9 === 'Ledger 372' && timeline === 'x' && cardsOf(dealtOn).every((c) => c.cardKind === 'k9') && !dealtOn.some((x) => x.cardKindDef) && m.kindsOn(set).length === 1,
    J([row.when ?? null, after.when ?? null, timeline, cardsOf(dealtOn).map((c) => c.cardKind), dealtOn.filter((x) => x.cardKindDef).length])];
});
run('E7: a press on a shared When writes every event under it', () => {
  const boxes = m.setWhen(m.setWhen([card('a', 'A', { seq: 0 }), card('b', 'B', { seq: 1 }), card('c', 'C', { seq: 2 })], 'a', '1902', say, T), 'b', '1902', say, T);
  const line = m.byWhen(m.timelineRows({ id: 't', name: 't', boxes }, []))[0];
  const next = m.setWhenOfLine(boxes, line.rows.map((r) => r.card), '1903', say, T);
  const got = m.timelineRows({ id: 't', name: 't', boxes: next }, []).map((r) => r.when ?? null);
  return [J(got) === J(['1903', '1903', null]), J(got)];
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nEVENT-CARD-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
