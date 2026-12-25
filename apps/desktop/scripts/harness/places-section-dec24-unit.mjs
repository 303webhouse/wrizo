// PLACES AS A SECTION (TRUST; Fable, Dec 24: next-wave-brief-dec24.md, part 2: "Characters for another kind"): the places this Page names, by itself the name alone; her line, Picture and Also Called are
// one press each; Size, Condition, Terrain and Weather never (they may be rolled words); order as they first appear, or A to Z. The real modules, her store stood in. No browser.
// Run (from apps/desktop): node scripts/harness/places-section-dec24-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const EXPECTED = 8;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 600))); };
const store = new Map();
const stubs = {
  persistence: { getJournalEntries: () => [...store.values()], getJournalEntry: (id) => store.get(id), getDeletedEntries: () => [], getProject: () => null, getDrawer: () => null, getDrawers: () => [], isAutoSet: () => false },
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
const card = (id, cardKind, text, extra = {}) => ({ id, kind: 'text', x: 0.2, y: 0.2, w: 0.1, h: 0.05, z: 1, ...(cardKind ? { cardKind } : {}), text, ...extra });
const RIDDEN = { size: 'town', condition: 'ruined', terrain: 'coast', weather: 'fog' };
const boxes = () => [
  card('varn', 'studio-place', 'Varn\nThe harbour town on the salt road.', { fields: { ...RIDDEN, alsocalled: 'the Berths', picture: { e: 'map', b: 'pic' } } }),
  card('abbey', 'studio-place', 'Glass Abbey\nKeeps the ledger.', { fields: RIDDEN }),
  card('fen', 'studio-place', 'Fen End', { fields: RIDDEN }),
  card('maren', 'person', 'Maren'),
  card('pic', undefined, 'A sketch', { file: 'file:ab12cd34ef' }),
];
try {
  const W = lib('worldSections.ts'), P = lib('castPresses.ts');
  store.set('map', { id: 'map', projectId: 'doc', pageType: 'board', text: 'Map', boxes: boxes() });
  store.set('one', { id: 'one', projectId: 'doc', orderIndex: 1, createdAt: '2', text: 'Maren sailed from the Berths to Glass Abbey.' });
  let builds = { kind: 'places', board: { id: 'map', at: '1' } };
  const sec = () => ({ id: 'places', projectId: 'doc', text: '', pageSettings: { name: 'Places', builds } });
  const rows = () => W.worldCast(sec());
  ok('P1 the places this Page names, each as it writes it, in the order they first appear, and no Person', W.worldText(sec()) === '>< The Berths\n>< Glass Abbey' && W.buildsWorld(sec()), W.worldText(sec()));
  builds = P.pressAll(builds, rows(), 'line', true, '2026-12-24T01:00:00Z');
  builds = P.pressAll(builds, rows(), 'alsoCalled', true, '2026-12-24T01:00:00Z');
  builds = P.pressAll(builds, rows(), 'portrait', true, '2026-12-24T01:00:00Z');
  const all = W.worldText(sec()), entries = W.castEntries(sec());
  // SUPERSEDED (TRUST; Fable, Dec 24, 3:40 pm, NOMAD's find: headed "The Berths", then "Also Called the Berths"). The old line, verbatim:
  // ok('P2 her line, Also Called and the picture, each by its press', all.startsWith('**The Berths**\nAlso Called the Berths\nThe harbour town on the salt road.') && all.includes('**Glass Abbey**\nKeeps the ledger.') && J(entries.map((e) => e.portrait)) === J(['file:ab12cd34ef', null]), [all, entries]);
  ok('P2 [successor] her line, Also Called and the picture, each by its press; the name it stands under is not said again, and the Card\'s own name is', all.startsWith('**The Berths**\nAlso Called Varn\nThe harbour town on the salt road.') && all.includes('**Glass Abbey**\nKeeps the ledger.') && J(entries.map((e) => e.portrait)) === J(['file:ab12cd34ef', null]), [all, entries]);
  ok('P3 Size, Condition, Terrain and Weather never', !/town|ruined|fog|coast\b/i.test(all.replace('harbour town', '')), all);
  builds = { ...builds, order: { by: 'az', at: '2' } };
  ok('P4 A to Z', J(rows().filter((r) => r.on).map((r) => r.shown)) === J(['Glass Abbey', 'The Berths']), rows().map((r) => r.shown));
  builds = { ...builds, order: { by: 'first', at: '3' } };
  ok('P5 a place the Page never names is listed off, by its own name', rows().filter((r) => !r.on).map((r) => r.name).join() === 'Fen End', rows().map((r) => [r.shown, r.on]));
  const before = W.worldText(sec());
  store.set('map', { ...store.get('map'), boxes: boxes().map((b) => (b.id === 'abbey' ? { ...b, deletedAt: '2026-12-24T03:00:00Z' } : b)) });
  ok('P6 a Place Card in the Trash keeps the line she let in, and its row says so', W.worldText(sec()) === before && rows().find((r) => r.card === 'abbey').trashed === true, [W.worldText(sec()), before]);
  const persons = { kind: 'characters', board: { id: 'map', at: '1' } };
  ok('P7 and Characters on the same Board lists no place', W.worldText({ ...sec(), pageSettings: { name: 'Characters', builds: persons } }) === '>< Maren', W.worldText({ ...sec(), pageSettings: { name: 'Characters', builds: persons } }));
  // a place said by its own name keeps its other names; with two of them and one as its heading, the rest and its own name
  const two = () => boxes().map((b) => (b.id === 'varn' ? { ...b, fields: { ...b.fields, alsocalled: 'the Berths, Saltside' } } : b));
  const said = (words) => { store.set('map', { ...store.get('map'), boxes: two() }); store.set('one', { ...store.get('one'), text: words }); const nowBuilds = P.pressAll({ kind: 'places', board: { id: 'map', at: '1' } }, W.worldCast({ ...sec(), pageSettings: { name: 'Places', builds: { kind: 'places', board: { id: 'map', at: '1' } } } }), 'alsoCalled', true, '2026-12-24T04:00:00Z'); return W.worldText({ ...sec(), pageSettings: { name: 'Places', builds: nowBuilds } }).split('\n').slice(0, 2); };
  const own = said('She saw Varn at last.'), alias = said('She sailed from the Berths.');
  ok('P8 said by its own name it keeps its other names; said by one of them, the others and its own name', J(own) === J(['**Varn**', 'Also Called the Berths, Saltside']) && J(alias) === J(['**The Berths**', 'Also Called Varn, Saltside']), [own, alias]);
} catch (e) { ok('C0 the modules load', false, String(e.stack || e.message).slice(0, 500)); }
const n = checks.filter(Boolean).length;
console.log(n === checks.length && checks.length === EXPECTED ? `PLACES-SECTION VERIFY: PASS - ${n}/${EXPECTED}` : `PLACES-SECTION VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`);
process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1);
