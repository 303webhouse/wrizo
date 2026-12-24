// HER TIMELINE ON HER PAGE, its reading (FIX; Fable, Dec 24, 12:10 am; world-sections-build-brief-dec23.md sections 1, 2, 5; OP9, OP10, and OP14's two Cards). Browserless: the real store/worldTimeline.ts.
//   T1  what is offered: her Board's order; never a Card made by Save This Talk, never one holding only the app's question; no tag, no cite code, in any word
//   T2  OP9: before a press nothing shows and nothing goes out; Up to Here on the fourth of twelve shows four, each with its When and first line, in her order, and nothing of the other eight
//   T3  a press for many leaves off the one she took off
//   T4  OP10: she moves the second on the Board, changes its When, adds one before the third: the Page is as it was, what changed is said, the new one waits
//   T5  one press takes it: the new When, at its new place
//   T6  Words: a press writes it on each listed event; her words are held when the event is let in, and only then
//   T7  trimmed is not changed: only a changed Card is said, with what it said that day
//   T8  a Card gone: what is held stays on the Page, the row says so
//   T9  nothing handed to it is written
//
// Run:  node apps/desktop/scripts/harness/fix-world-timeline-unit-dec24.mjs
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
const ok = (name, pass, detail = '') => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(detail).slice(0, 900)}]`}`); };
const J = (v) => JSON.stringify(v);
const WANT = 9;
if (!fs.existsSync(path.join(SRC, 'store', 'worldTimeline.ts'))) {
  console.log('FAIL  src/store/worldTimeline.ts does not exist yet\n\nWORLD-TIMELINE-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
const res = await build({ stdin: { contents: "export * from './store/worldTimeline';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')] });
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const T = '2026-04-01T00:00:00.000Z';
const def = { id: 'kind-event', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id: 'event', name: 'Event', fields: [{ id: 'when', name: 'When', type: 'text' }] } };
const card = (id, text, when, extra = {}) => ({ id, kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1, updatedAt: T, text, cardKind: 'event', ...(when ? { fields: { when } } : {}), ...extra });
const YEARS = Array.from({ length: 12 }, (_, i) => `Ledger ${371 + i * 5}`);
const twelve = YEARS.map((y, i) => card(`e${i + 1}`, `Event number ${i + 1}\nWhat came of number ${i + 1}.`, y));
const BOARD = [def, ...twelve];
const freeze = (v) => { if (v && typeof v === 'object') { Object.values(v).forEach(freeze); Object.freeze(v); } return v; };
freeze(BOARD);
const none = () => freeze({ kind: 'timeline', board: { id: 'b', at: '2026-04-01T00:00:00.000Z' } });
const names = (list) => list.map((r) => r.card);

// T1
const odd = [def, card('a', 'The sluice #varn\nNine minutes late [@c-alder], by her count. #flood', 'Ledger 398'), card('talk', 'What the Tutor said', 'Ledger 1', { talk: true }),
  { id: 'ask', kind: 'text', x: 0, y: 0, w: 0.2, h: 0.1, z: 1, updatedAt: T, text: '', prompt: 'What happened first?', deckStep: { deck: 'timeline', step: 1 } }, card('b', 'Jory comes home', '')];
const got = m.eventsOf(odd);
ok('T1 what is offered: her order; no talk Card, no unanswered question; no tag or cite code', J(names(got)) === J(['a', 'b']) && got[0].line === 'The sluice' && got[0].words === 'Nine minutes late, by her count.' && got[0].when === 'Ledger 398' && got[1].when === '', J(got));

// T2
const all = m.eventsOf(BOARD);
const before = m.shows(none(), all);
const four = freeze(m.upToHere(none(), all, 'e4', 10));
const rows = m.shows(four, all);
const md = m.timelineMarkdown(four, all);
ok('T2 OP9: nothing before; Up to Here on the fourth shows four, each with its When and first line, in her order; nothing of the other eight',
  before.length === 0 && m.timelineMarkdown(none(), all) === '' && J(names(rows)) === J(['e1', 'e2', 'e3', 'e4']) && rows.every((r, i) => r.when === YEARS[i] && r.line === `Event number ${i + 1}` && r.words === '')
  && /Ledger 371/.test(md) && /Event number 4/.test(md) && !/Event number (5|6|7|8|9|10|11|12)\b/.test(md) && !/Ledger 391/.test(md) && !/What came of/.test(md), J([rows, md]));

// T3
const off = freeze(m.takeOff(four, 'e2', 11));
const six = m.upToHere(off, all, 'e6', 12);
ok('T3 a press for many leaves off the one she took off', J(names(m.shows(off, all))) === J(['e1', 'e3', 'e4']) && J(names(m.shows(six, all))) === J(['e1', 'e3', 'e4', 'e5', 'e6']) && J(names(m.shows(m.upToHere(off, all, 'e2', 13), all))) === J(['e1', 'e2', 'e3', 'e4']), J(names(m.shows(six, all))));

// T4
const moved = { ...twelve[1], fields: { when: 'Ledger 500' } };
const fresh = card('n1', 'A new thing\nNot yet let in.', 'Ledger 372');
const after = freeze([def, twelve[0], fresh, twelve[2], twelve[3], moved, ...twelve.slice(4)]);
const now = m.eventsOf(after);
const ch = m.changed(four, now);
ok('T4 OP10: the Page is as it was; the change is said of that one card; the new one waits',
  J(m.shows(four, now).map((r) => [r.card, r.when, r.line])) === J(rows.map((r) => [r.card, r.when, r.line])) && m.timelineMarkdown(four, now) === md && J(Object.keys(ch)) === J(['e2']) && ch.e2.moved === true && J(ch.e2.fields) === J([{ field: 'when', was: YEARS[1], now: 'Ledger 500' }]), J(ch));

// T5
const took = m.takeIt(four, now, 'e2', 20);
ok('T5 one press takes it: the new When, at its new place', J(names(m.shows(took, now))) === J(['e1', 'e3', 'e4', 'e2']) && m.shows(took, now)[3].when === 'Ledger 500' && Object.keys(m.changed(took, now)).length === 0, J(m.shows(took, now)));

// T6
const worded = freeze(m.pressWords(four, all, true, 30));
const later = m.letIn(worded, all, 'e7', 31);
const heldOf = (b, id) => b.cards?.[id]?.held?.words?.mine ?? null;
ok('T6 Words: on each listed event; held when it is let in, and only then',
  m.shows(worded, all).every((r, i) => r.words === `What came of number ${i + 1}.`) && all.every((e) => worded.cards[e.card].show.words.on === true) && heldOf(worded, 'e7') === null && heldOf(later, 'e7') === 'What came of number 7.' && m.shows(later, all)[4].words === 'What came of number 7.'
  && m.shows(m.pressWords(later, all, false, 32), all).every((r) => r.words === '') && !('all' in worded), J(m.shows(worded, all)));

// T7
const trimmed = freeze(m.trim(worded, 'e3', 'words', 'What came of it.', 40));
const same = m.changed(trimmed, all);
const rewritten = m.eventsOf([def, ...twelve.map((c) => (c.id === 'e3' ? { ...c, text: 'Event number 3\nShe poisoned the well.' } : c))]);
const c7 = m.changed(trimmed, rewritten);
ok('T7 trimmed is not changed; a changed Card is said with what it said that day, and the Page keeps her words',
  Object.keys(same).length === 0 && J(c7.e3?.fields) === J([{ field: 'words', was: 'What came of number 3.', now: 'She poisoned the well.' }]) && m.shows(trimmed, rewritten)[2].words === 'What came of it.' && !/poisoned/.test(m.timelineMarkdown(trimmed, rewritten)), J([same, c7]));

// T8
const less = m.eventsOf([def, ...twelve.filter((c) => c.id !== 'e1')]);
ok('T8 a Card gone: what is held stays, and the row says so', J(names(m.shows(four, less))) === J(['e1', 'e2', 'e3', 'e4']) && m.shows(four, less)[0].gone === true && m.shows(four, less)[0].line === 'Event number 1' && m.changed(four, less).e1?.gone === true, J(m.shows(four, less)[0]));

// T9
let threw = '';
try { const b = freeze(m.upToHere(none(), all, 'e3', 1)); m.takeOff(b, 'e1', 2); m.letIn(b, all, 'e9', 3); m.pressWords(b, all, true, 4); m.trim(b, 'e2', 'line', 'x', 5); m.takeIt(b, all, 'e2', 6); m.changed(b, all); m.timelineMarkdown(b, all); } catch (e) { threw = String(e.message); }
ok('T9 nothing handed to it is written', !threw, threw);

const failed = checks.filter((c) => !c).length;
console.log(`\nWORLD-TIMELINE-UNIT VERIFY: ${!failed && checks.length === WANT ? `PASS (${WANT} checks)` : `FAIL - ${failed}/${checks.length} failed, ${WANT} wanted`}`);
if (failed || checks.length !== WANT) process.exitCode = 1;
