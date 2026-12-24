// EXPORT: BEFORE YOU EXPORT SAYS WHAT COMES FROM HER WORLD (Fable, Dec 24, 12:55 am; world-sections-build-brief-dec23.md section 3, picture 12): "From Your World: 6 People, 4 Events. 1 Card Has Changed."
// The real reorg/exportWorld.ts over TRUST's and FIX's readings (store/worldSections.ts), with her store stood in. No browser.
//   W1  people: those listed by the Sections that go out, each once; a name only in a Section ticked out brings no one
//   W2  events: those standing on the Page, a Card since gone from the Board among them
//   W3  changed: a let-in Card whose words are not what they were that day, or that has gone; one that only moved is not a change, and one she took off is not counted
//   W4  nothing is counted from a Section she took over (Edit It Yourself), one with words of hers, or one ticked out
//   W5  each count says which Section it goes to
//   W6  nothing from her world: no line at all
//   W7  a Glossary's words are counted as words, never as places, each once; a changed Word's Card is a changed Card (Fable, Dec 24, 12:43 pm)
// Run: node scripts/harness/export-win-world-unit-dec24.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const NAMES = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'];
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 700))); };

const store = new Map();
const persistence = {
  getJournalEntries: () => [...store.values()], getJournalEntry: (id) => store.get(id), getDeletedEntries: () => [], getProject: (id) => (id === 'doc' ? { id: 'doc', title: 'Draft One' } : null),
  isAutoSet: () => false, isUnborn: () => false, subscribe: () => () => {}, getSystemKind: () => null, isPairedPlanBoard: () => false,
};
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React, esModuleInterop: true } }).outputText;
  const m = { exports: {} }; cache.set(file, m);
  new Function('require', 'module', 'exports', out)((p) => {
    if (p.split('/').pop() === 'persistence') return persistence;
    if (/\.(woff2?|ttf|css)($|\?)|\?url$/.test(p)) return { default: '' };   // her type faces and sheets: no part of a reading
    if (!p.startsWith('.')) return require(p);
    const at = path.resolve(path.dirname(file), p);
    const real = [`${at}.ts`, `${at}.tsx`, path.join(at, 'index.ts')].find((f) => fs.existsSync(f));
    return load(real);
  }, m, m.exports);
  return m.exports;
}
const lib = (...f) => load(path.join(SRC, ...f));

const person = (id, name, line = '') => ({ id, kind: 'text', x: 0, y: 0, w: 200, h: 100, z: 1, cardKind: 'person', text: line ? `${name}\n${line}` : name });
const word = (id, means) => ({ id, kind: 'text', x: 0, y: 0, w: 200, h: 100, z: 1, cardKind: 'word', text: id, fields: { means } });
const card = (id, i, text) => ({ id, kind: 'text', x: 40 + i * 260, y: 40, w: 240, h: 100, z: i + 1, cardKind: 'event', text });
const at = (n) => `2026-12-24T0${n}:00:00.000Z`;
const page = (id, orderIndex, text, pageSettings, more) => store.set(id, { id, projectId: 'doc', text, orderIndex, createdAt: `2026-04-0${orderIndex + 1}`, ...(pageSettings ? { pageSettings } : {}), ...more });
const board = (id, boxes) => store.set(id, { id, projectId: 'doc', pageType: 'board', text: id, boxes, createdAt: '2026-04-09' });

// her Doc: a Characters Section, two of her own, one she ticks out, and a Timeline
const PEOPLE = [person('maren', 'Maren', 'Harbourmaster of Varn.'), person('jory', 'Jory', 'Ferryman.'), person('ivo', 'Ivo'), person('hesper', 'Hesper')];
const EVENTS = [card('flood', 0, 'The flood'), card('hook', 1, 'The hook is moved'), card('row', 2, 'Hesper rows out'), card('count', 3, 'The count')];
let X, T;
function set(changes = {}) {
  store.clear();
  board('ppl', changes.people ?? PEOPLE);
  board('times', changes.events ?? EVENTS);
  const cards = { maren: { show: { line: { on: true, at: at(1) } }, held: { line: { mine: 'Harbourmaster of Varn.', at: at(1) } } }, hesper: { who: { in: false, at: at(1) }, show: { line: { on: true, at: at(1) } }, held: { line: { mine: 'Gone to sea.', at: at(1) } } } };
  page('cast', 0, '', { name: 'Characters', builds: { kind: 'characters', board: { id: 'ppl', at: at(0) }, cards } });
  page('one', 1, 'Maren found the tide book. "Move the hook," said Jory.');
  page('two', 2, 'Hesper rowed out. The count was short.');
  page('out', 3, 'Ivo arrives.', { name: 'Outline' });
  let tl = { kind: 'timeline', board: { id: 'times', at: at(0) } };
  const offered = T.eventsOf(EVENTS);
  for (const id of ['flood', 'hook', 'row']) tl = T.letIn(tl, offered, id, at(2));
  page('tl', 4, '', { name: 'Timeline', builds: tl });
}
const ALL = ['cast', 'one', 'two', 'tl'];

try {
  X = lib('reorg', 'exportWorld.ts'); T = lib('store', 'worldTimeline.ts');
  set();
  const a = X.fromWorld(ALL), b = X.fromWorld([...ALL, 'out']);
  ok('W1 people: listed by the Sections going out, each once; the ticked-out Section brings no one', !!a && a.people === 2 && !!b && b.people === 3, [a, b]);
  ok('W2 events: the three she let in stand on the Page', !!a && a.events === 3, a);
  // later the Board changes: Maren's line, one event's words, one event moved, one Card gone
  set({ people: [person('maren', 'Maren', 'Harbourmaster of Varn. She poisoned the well.'), ...PEOPLE.slice(1, 3), person('hesper', 'Hesper', 'Back again.')], events: [card('row', 0, 'Hesper rows out'), card('flood', 1, 'The great flood'), card('count', 3, 'The count')] });
  const c = X.fromWorld(ALL);
  ok('W3 changed: her line and an event\'s words differ and a Card has gone (3); a move alone, or a Card she took off, is not counted; the gone event still stands', !!c && c.changed === 3 && c.events === 3 && c.people === 2, c);
  set({ events: [card('hook', 0, 'The hook is moved'), card('flood', 1, 'The flood'), card('row', 2, 'Hesper rows out'), card('count', 3, 'The count')] });
  const moved = X.fromWorld(ALL);
  set();
  store.get('cast').pageSettings.builds.own = { v: true, at: at(3) };
  const own = X.fromWorld(ALL);
  set(); page('tl', 4, 'My own words about the years.', store.get('tl').pageSettings);
  const words = X.fromWorld(ALL);
  set();
  const unticked = X.fromWorld(['one', 'two']);
  ok('W4 nothing from a Section she took over, one with words of hers, or one ticked out; a move alone says nothing has changed', !!own && own.people === 0 && own.events === 3 && !!words && words.events === 0 && words.people === 2 && unticked === null && !!moved && moved.changed === 0, [own, words, unticked, moved]);
  set({ events: [card('flood', 0, 'The great flood'), ...EVENTS.slice(1)] });
  const where = X.fromWorld(ALL);
  ok('W5 each count says which Section it goes to; "changed" goes to the first that holds a changed Card', !!where && J(where.at) === J({ people: 'cast', events: 'tl', changed: 'tl' }) && where.changed === 1, where);
  store.clear(); page('one', 0, 'Maren slept.'); page('cast', 1, '', { name: 'Characters', builds: { kind: 'characters', board: { id: 'ppl', at: at(0) } } });
  ok('W6 nothing from her world: no line at all', X.fromWorld(['one']) === null && X.fromWorld(['one', 'cast']) === null, [X.fromWorld(['one']), X.fromWorld(['one', 'cast'])]);
  // a Glossary: the words this Page says, one of them since given another meaning; 'scrip' is on the Board and said nowhere
  const let1 = (v) => ({ show: { means: { on: true, at: at(1) } }, held: { means: { mine: v, at: at(1) } } });
  const gl = (means) => {
    store.clear();
    board('words', [word('neap', means), word('berth', 'A place to tie up.'), word('scrip', 'Paper money.')]);
    page('one', 0, 'The ninth berth had taken water in the neap.');
    page('gl', 1, '', { name: 'Glossary', builds: { kind: 'glossary', board: { id: 'words', at: at(0) }, cards: { neap: let1('The lowest tide.') } } });
  };
  gl('The lowest tide.');
  const g = X.fromWorld(['one', 'gl']);
  gl('The weakest tide.');
  const h = X.fromWorld(['one', 'gl']);
  const counts = (x) => x && [x.people, x.places, x.words, x.events, x.changed, x.map];
  ok('W7 a Glossary counts its words as words, never as places; a changed Word\'s Card is a changed Card', J(counts(g)) === J([0, 0, 2, 0, 0, 0]) && J(counts(h)) === J([0, 0, 2, 0, 1, 0]) && g.at.words === 'gl' && g.at.places === undefined && h.at.changed === 'gl', [g, h]);
} catch (e) { for (let i = checks.length; i < 7; i += 1) ok(`${NAMES[i]} the reading loads and runs`, false, String(e.stack || e.message).split('\n').slice(0, 3).join(' | ')); }
const n = checks.filter(Boolean).length;
console.log(n === checks.length && checks.length === NAMES.length ? `\nEXPORT-WIN-WORLD-UNIT VERIFY: PASS (${n} checks)` : `\nEXPORT-WIN-WORLD-UNIT VERIFY: FAIL - ${NAMES.length - n}/${NAMES.length} failed`);
process.exit(n === checks.length && checks.length === NAMES.length ? 0 : 1);
