// WHAT SHE LETS IN (TRUST; Fable, Dec 24: her world on her Page, tip 3; the brief's sections 1, 2 and 5, checks OP3, OP4 and OP18). A press lets a Card's words in, and they are held as they stood: she can
// trim them there; a later change on the Card does not reach the page until she takes it. A press for everyone covers whom the Page lists then. Two devices keep every press. The real modules, her store
// stood in. No browser. Run (from apps/desktop): node scripts/harness/characters-let-in-dec24-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const EXPECTED = 9;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 600))); };
const store = new Map();
const stubs = {
  persistence: { getJournalEntries: () => [...store.values()], getJournalEntry: (id) => store.get(id), getProject: () => null, isAutoSet: () => false },
  deskLexicon: { deskTerm: (k) => ({ worldBorn: 'Born {v}', worldAlsoCalled: 'Also Called {v}' })[k] ?? k },
};
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React } }).outputText;
  const m = { exports: {} }; cache.set(file, m);
  new Function('require', 'module', 'exports', out)((p) => {
    const base = p.split('/').pop();
    if (stubs[base]) return stubs[base];
    if (!p.startsWith('.')) return require(p);
    const at = path.resolve(path.dirname(file), p);
    const real = [`${at}.ts`, `${at}.tsx`, path.join(at, 'index.ts')].find((f) => fs.existsSync(f));
    return load(real);
  }, m, m.exports);
  return m.exports;
}
const lib = (f) => load(path.join(SRC, 'store', f));
const card = (id, cardKind, text, fields) => ({ id, kind: 'text', x: 0, y: 0, w: 200, h: 100, z: 1, cardKind, text, ...(fields ? { fields } : {}) });
const board = (mareNLine) => ({ id: 'ppl', projectId: 'doc', pageType: 'board', text: 'People', boxes: [
  card('maren', 'person', `Maren Oake\n${mareNLine}`, { born: '1042 AR', alsocalled: 'the Harbourmaster', house: { e: 'ppl', b: 'oake' }, secret: 'never' }),
  card('jory', 'person', 'Jory\nSails the salt barges.'),
  card('oake', 'house', 'Oake'),
] });
try {
  const W = lib('worldSections.ts'), P = lib('castPresses.ts');
  store.set('ppl', board('Harbourmaster of Varn. She drowned Tam.'));
  store.set('one', { id: 'one', projectId: 'doc', orderIndex: 1, createdAt: '2', text: 'Maren waited for Jory.' });
  const sec = () => ({ id: 'cast', projectId: 'doc', text: '', pageSettings: { name: 'Characters', builds } });
  let builds = { kind: 'characters', board: { id: 'ppl', at: '1' } };
  const row = (id) => W.worldCast(sec()).find((r) => r.card === id);
  ok('T1 by itself the names, centred, and nothing of her Cards', W.worldText(sec()) === '>< Maren\n>< Jory', W.worldText(sec()));
  builds = P.pressOne(builds, row('maren'), 'line', true, '2026-12-24T01:00:00Z');
  builds = P.holdWords(builds, row('maren'), 'line', 'Harbourmaster of Varn.', '2026-12-24T01:01:00Z');
  const trimmed = W.worldText(sec());
  ok('T2 (OP3) her line let in and trimmed: the page says that, at the left, and the Card is untouched', trimmed.includes('**Maren**\nHarbourmaster of Varn.') && !trimmed.includes('drowned') && !trimmed.includes('><') && store.get('ppl').boxes[0].text.includes('drowned'), trimmed);
  store.set('ppl', board('Harbourmaster of Varn. She drowned Tam. She poisoned the well.'));
  const later = row('maren');
  ok('T3 (OP4) the Card changes: the page does not, and the row says so', W.worldText(sec()) === trimmed && J(later.changed) === J(['line']) && later.facts.line.includes('poisoned'), [W.worldText(sec()), later.changed]);
  builds = P.takeIt(builds, later, 'line', '2026-12-24T02:00:00Z');
  ok('T4 (OP4) only a press takes it', W.worldText(sec()).includes('poisoned') && row('maren').changed.length === 0, W.worldText(sec()));
  builds = P.pressAll(builds, W.worldCast(sec()), 'house', true, '2026-12-24T03:00:00Z');
  builds = P.pressAll(builds, W.worldCast(sec()), 'born', true, '2026-12-24T03:00:00Z');
  builds = P.pressAll(builds, W.worldCast(sec()), 'alsoCalled', true, '2026-12-24T03:00:00Z');
  builds = P.pressAll(builds, W.worldCast(sec()), 'fullName', true, '2026-12-24T03:00:00Z');
  const all = W.worldText(sec());
  ok('T5 House, Born, Also Called and Full Name, each let in by its press, and no other field', all.startsWith('**Maren Oake** *Oake*\nBorn 1042 AR\nAlso Called the Harbourmaster\nHarbourmaster') && !all.includes('never'), all);
  store.set('two', { id: 'two', projectId: 'doc', orderIndex: 2, createdAt: '3', text: 'Then Hesper came.' });
  store.set('ppl', { ...store.get('ppl'), boxes: [...store.get('ppl').boxes, card('hesper', 'person', 'Hesper\nKept the harbour.', { born: '990' })] });
  ok('T6 a press covered whom the Page listed then: one named later joins by name alone', W.worldText(sec()).trim().endsWith('**Hesper**'), W.worldText(sec()));
  ok('T7 a press for everyone is on only when everyone listed has it', P.allHave(W.worldCast(sec()), 'born') === false && P.allHave(W.worldCast(sec()).filter((r) => r.card !== 'hesper'), 'born') === true);
  builds = P.pressAll(builds, W.worldCast(sec()), 'line', false, '2026-12-24T04:00:00Z');
  builds = P.pressAll(builds, W.worldCast(sec()), 'house', false, '2026-12-24T04:00:00Z');
  builds = P.pressAll(builds, W.worldCast(sec()), 'born', false, '2026-12-24T04:00:00Z');
  builds = P.pressAll(builds, W.worldCast(sec()), 'alsoCalled', false, '2026-12-24T04:00:00Z');
  builds = P.pressAll(builds, W.worldCast(sec()), 'fullName', false, '2026-12-24T04:00:00Z');
  ok('T8 everything off: names alone, centred again, and her held words are kept', W.worldText(sec()) === '>< Maren\n>< Jory\n>< Hesper' && builds.cards.maren.held.line.mine.includes('poisoned'), W.worldText(sec()));
  const C = lib('carryBuilds.ts');
  const mine = { kind: 'characters', board: { id: 'ppl', at: '1' }, cards: { maren: { show: { line: { on: true, at: '2' } }, held: { line: { mine: 'Mine.', at: '2' } } } } };
  const theirs = { kind: 'characters', board: { id: 'ppl', at: '1' }, cards: { maren: { show: { born: { on: true, at: '3' } }, held: { born: { mine: '1042', at: '3' }, line: { mine: 'Older.', at: '1' } } } } };
  const j = C.carryBuilds({ pageSettings: { builds: mine } }, { pageSettings: { builds: theirs } });
  ok('T9 (OP18) two devices: every press is kept, the newer of one press wins', !!j && j.builds.cards.maren.show.line.on && j.builds.cards.maren.show.born.on && j.builds.cards.maren.held.line.mine === 'Mine.' && j.builds.cards.maren.held.born.mine === '1042', j && j.builds.cards.maren);
} catch (e) { ok('T0 the modules load', false, String(e.stack || e.message).slice(0, 500)); }
const n = checks.filter(Boolean).length;
console.log(n === checks.length && checks.length === EXPECTED ? `CHARACTERS-LET-IN VERIFY: PASS - ${n}/${EXPECTED}` : `CHARACTERS-LET-IN VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`);
process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1);
