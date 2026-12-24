// HER FAMILY TREE AS A SECTION (TRUST; Fable, Dec 24: next-wave-brief-dec24.md, part 2): nobody is in it by itself. She lets people in, one by one or All of This House; a line stands only between two who
// are both in; any line can be taken off; it is drawn from the family chart's own layout. The real modules, her store stood in. No browser. Run (from apps/desktop): node scripts/harness/family-tree-dec24-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const EXPECTED = 11;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 700))); };
const store = new Map();
const stubs = {
  persistence: { getJournalEntries: () => [...store.values()], getJournalEntry: (id) => store.get(id), getDeletedEntries: () => [], getProject: () => null, getDrawer: () => null, getDrawers: () => [], isAutoSet: () => false },
  deskLexicon: { deskTerm: (k) => k },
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
const link = (b) => ({ e: 'ppl', b });
const card = (id, cardKind, text, fields, extra = {}) => ({ id, kind: 'text', x: 0, y: 0, w: 200, h: 100, z: 1, cardKind, text, ...(fields ? { fields } : {}), ...extra });
const boxes = () => [
  card('hesper', 'person', 'Hesper', { partner: link('tam'), house: link('oake') }),
  card('tam', 'person', 'Tam'),
  card('maren', 'person', 'Maren', { parent: link('hesper'), parent2: link('tam'), house: link('oake') }),
  card('jory', 'person', 'Jory', { parent: link('hesper'), house: link('oake') }),
  card('ivo', 'person', 'Ivo'),
  card('oake', 'house', 'Oake'),
];
try {
  const T = load(path.join(SRC, 'store', 'familyTree.ts'));
  store.set('ppl', { id: 'ppl', projectId: 'doc', pageType: 'board', text: 'People', boxes: boxes() });
  let builds = { kind: 'tree', board: { id: 'ppl', at: '1' } };
  const sec = () => ({ id: 'tree', projectId: 'doc', text: '', pageSettings: { name: 'Family Tree', builds } });
  const cast = () => T.treeCast(sec());
  const lines = () => cast().lines.filter((l) => l.on).map((l) => `${l.kind} ${l.from}>${l.to}`).sort();
  const seat = (id) => cast().seats.find((s) => s.card === id);
  ok('F1 by itself nobody is in it', cast().people.every((p) => !p.on) && cast().seats.length === 0 && cast().paths.length === 0, cast().people);
  const oake = cast().houses.find((h) => h.card === 'oake');
  builds = T.letInHouse(builds, oake, '2026-12-24T01:00:00Z');
  ok('F2 All of This House lets in that House\'s people, and only them', J(cast().people.filter((p) => p.on).map((p) => p.card).sort()) === J(['hesper', 'jory', 'maren']), cast().people);
  ok('F3 a line stands only between two who are both in', J(lines()) === J(['parent hesper>jory', 'parent hesper>maren']), lines());
  builds = T.pressPerson(builds, 'tam', true, '2026-12-24T02:00:00Z');
  ok('F4 the other parent let in brings their lines', J(lines()) === J(['parent hesper>jory', 'parent hesper>maren', 'parent tam>maren', 'partner hesper>tam']), lines());
  const tamLine = cast().lines.find((l) => l.kind === 'parent' && l.from === 'tam');
  builds = T.pressLine(builds, tamLine.id, false, '2026-12-24T03:00:00Z');
  ok('F5 a line she takes off is not drawn', !lines().includes('parent tam>maren') && cast().paths.length === 3, [lines(), cast().paths.map((p) => p.id)]);
  const h = seat('hesper'), t = seat('tam'), m = seat('maren'), j = seat('jory');
  ok('F6 drawn as the chart lays it out: partners side by side, children below, nobody on anybody', !!h && !!t && !!m && !!j && h.y === t.y && m.y > h.y && j.y === m.y && Math.abs(h.x - t.x) >= h.w && Math.abs(m.x - j.x) >= m.w, [h, t, m, j]);
  store.set('ppl', { ...store.get('ppl'), boxes: boxes().map((b) => (b.id === 'jory' ? { ...b, deletedAt: '2026-12-24T04:00:00Z' } : b)) });
  ok('F7 a Card in the Trash leaves it, and the rest stand', !seat('jory') && !cast().people.some((p) => p.card === 'jory') && !!seat('maren'), cast().seats);

  // THE FOUR SMALL ONES (Fable, Dec 24, 8:32 am): partners by two lines, an only child straight under its parent, names never under 8 pt
  builds = T.pressLine(builds, tamLine.id, true, '2026-12-24T05:00:00Z');
  const partner = cast().paths.find((p) => p.id.startsWith('line:partner'));
  ok('F8 partners are joined by two lines, as in the family chart', !!partner && (partner.d.match(/M /g) || []).length === 2, partner);
  store.set('ppl', { ...store.get('ppl'), boxes: [card('solo', 'person', 'Solo'), card('only', 'person', 'Only Child', { parent: link('solo') })] });
  builds = T.pressPerson(T.pressPerson(builds, 'solo', true, '6'), 'only', true, '6');
  const kid = cast().paths.find((p) => p.id.startsWith('line:parent:solo'));
  ok('F9 an only child\'s line is straight: one stroke down, no kink', !!kid && /^M [\d.]+ [\d.]+ V [\d.]+$/.test(kid.d), kid);
  const sibs = (n, name) => [card('ma', 'person', 'Mother'), ...Array.from({ length: n }, (_, i) => card('s' + i, 'person', name + ' ' + i, { parent: link('ma') }))];
  const fill = (n, name) => { store.set('ppl', { ...store.get('ppl'), boxes: sibs(n, name) }); builds = { kind: 'tree', board: { id: 'ppl', at: '1' } }; for (const x of sibs(n, name)) builds = T.pressPerson(builds, x.id, true, '7'); return cast(); };
  const six = fill(6, 'Wilhelmina');
  ok('F10 six in a row stand upright at 8 pt or more', six.turned === false && (624 / six.width) * 15 >= 10.6, [six.width, six.turned]);
  const nine = fill(9, 'Wilhelmina');
  ok('F11 a wider generation is Turned, where it prints at 8 pt or more', nine.turned === true && (864 / nine.width) * 15 >= 10.6, [nine.width, nine.turned]);
} catch (e) { ok('F0 the modules load', false, String(e.stack || e.message).slice(0, 500)); }
const n = checks.filter(Boolean).length;
console.log(n === checks.length && checks.length === EXPECTED ? `FAMILY-TREE VERIFY: PASS - ${n}/${EXPECTED}` : `FAMILY-TREE VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`);
process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1);
