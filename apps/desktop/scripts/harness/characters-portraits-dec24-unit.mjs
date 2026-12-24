// PORTRAITS, AND A CARD IN THE TRASH (TRUST; Fable, Dec 24, 2:02 am: her own picture only, a kept Silhouette never goes on a Page or in a file; "a Card in the Trash whose line she let in drops off the
// Page. The line is hers now: it stays, and its row says so"). The brief's section 2: portraits follow the Board; section 5: what is held stays, nothing drawn from a trashed Card shows. The real modules,
// her store stood in. No browser. Run (from apps/desktop): node scripts/harness/characters-portraits-dec24-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const EXPECTED = 7;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 600))); };
const store = new Map(), gone = new Set();
const stubs = {
  persistence: { getJournalEntries: () => [...store.values()].filter((e) => !gone.has(e.id)), getJournalEntry: (id) => (gone.has(id) ? null : store.get(id)), getDeletedEntries: () => [...store.values()].filter((e) => gone.has(e.id)), getProject: () => null, isAutoSet: () => false },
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
const card = (id, cardKind, text, extra = {}) => ({ id, kind: 'text', x: 0, y: 0, w: 200, h: 100, z: 1, ...(cardKind ? { cardKind } : {}), text, ...extra });
const board = (mare = {}) => ({ id: 'ppl', projectId: 'doc', pageType: 'board', text: 'People', boxes: [
  card('maren', 'person', 'Maren\nHarbourmaster of Varn.', { fields: { portrait: { e: 'ppl', b: 'pic' } }, ...mare }),
  card('jory', 'person', 'Jory'),
  card('tam', 'person', 'Tam', { fields: { portrait: { e: '', v: 1, face: 'round' } } }),
  card('pic', undefined, 'A photograph', { file: 'file:ab12cd34ef' }),
] });
try {
  const W = lib('worldSections.ts'), P = lib('castPresses.ts');
  store.set('ppl', board());
  store.set('one', { id: 'one', projectId: 'doc', orderIndex: 1, createdAt: '2', text: 'Maren waited for Jory and Tam.' });
  let builds = { kind: 'characters', board: { id: 'ppl', at: '1' } };
  const sec = () => ({ id: 'cast', projectId: 'doc', text: '', pageSettings: { name: 'Characters', builds } });
  const rows = () => W.worldCast(sec());
  builds = P.pressAll(builds, rows(), 'portrait', true, '2026-12-24T01:00:00Z');
  const entries = W.castEntries(sec());
  ok('P1 Portraits: her own picture through the Card\'s Portrait; no picture, and a kept Silhouette, leave the place empty', J(entries.map((x) => [x.card, x.portrait])) === J([['maren', 'file:ab12cd34ef'], ['jory', null], ['tam', null]]), entries);
  const words = W.worldText(sec());
  ok('P2 the words carry no file and no mark of one, and stand at the left', !words.includes('file:') && !words.includes('><') && words.startsWith('**Maren**'), words);
  store.set('ppl', { ...board(), boxes: board().boxes.map((b) => (b.id === 'pic' ? { ...b, file: 'file:ff00ff00ff' } : b)) });
  ok('P3 the picture follows the Board: nothing held, no Card Changed', W.castEntries(sec())[0].portrait === 'file:ff00ff00ff' && rows()[0].changed.length === 0, [W.castEntries(sec())[0], rows()[0].changed]);
  builds = P.pressOne(builds, rows()[0], 'line', true, '2026-12-24T02:00:00Z');
  const before = W.worldText(sec());
  store.set('ppl', board({ deletedAt: '2026-12-24T03:00:00Z' }));
  const after = W.worldText(sec()), maren = rows().find((r) => r.card === 'maren');
  ok('T1 her Card in the Trash: the line let in stays on the page, the row says so, and nothing is drawn from it', after === before && !!maren && maren.trashed === true && maren.changed.length === 0 && W.castEntries(sec())[0].portrait === null, [before, after, maren]);
  store.set('ppl', { ...board(), boxes: board().boxes.map((b) => (b.id === 'jory' ? { ...b, deletedAt: '2026-12-24T03:00:00Z' } : b)) });
  ok('T2 a Card in the Trash with nothing let in leaves', !rows().some((r) => r.card === 'jory'), rows().map((r) => r.card));
  store.set('ppl', board());
  gone.add('ppl');
  ok('T3 the Board in the Trash: what she let in stays, and each row says so', W.worldText(sec()).includes('Harbourmaster of Varn.') && rows().every((r) => r.trashed), [W.worldText(sec()), rows().map((r) => [r.card, r.trashed])]);
  ok('T4 and nothing drawn from it shows', W.castEntries(sec()).every((x) => x.portrait === null), W.castEntries(sec()));
} catch (e) { ok('C0 the modules load', false, String(e.stack || e.message).slice(0, 500)); }
const n = checks.filter(Boolean).length;
console.log(n === checks.length && checks.length === EXPECTED ? `CHARACTERS-PORTRAITS VERIFY: PASS - ${n}/${EXPECTED}` : `CHARACTERS-PORTRAITS VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`);
process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1);
