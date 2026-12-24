// THE MAP SECTION: WHAT IT IS HANDED (TRUST; Fable, Dec 24: tip 6 of world-sections-build-brief-dec23.md, its OP11 and OP12). By itself the picture has the land, what she drew, and the names her Page says
// at their pins. A label she typed and her scale are there only when she lets them in; a Card pinned to the Board never is. The picture is made of what it is handed and of nothing else (MAPS's pageMap),
// so this is where leaving out is decided. The real modules, her store stood in. No browser. Run (from apps/desktop): node scripts/harness/map-section-dec24-unit.mjs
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
  persistence: { getJournalEntries: () => [...store.values()], getJournalEntry: (id) => store.get(id), getDeletedEntries: () => [], getProject: (id) => (id === 'doc' ? { id: 'doc', drawerId: 'd' } : null), getDrawer: (id) => (id === 'd' ? { id: 'd', name: 'The Salt Road' } : null), getDrawers: () => [{ id: 'd', name: 'The Salt Road' }], isAutoSet: () => false },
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
const lib = (f) => load(path.join(SRC, 'store', f));
const NAMES = ['Varn', 'Tern Light', 'Glass Abbey', "Orrin's Ford", 'Low Hallow', 'Salt Marsh', 'Kettle Pass', 'Ash Gate', 'Mill Reach', 'The Narrows', 'Cold Harbour', 'Fen End', 'High Sett', 'Wren Cross'];
const place = (name, i) => ({ id: `pl${i}`, kind: 'text', x: 0.1 + (i % 7) * 0.12, y: 0.1 + Math.floor(i / 7) * 0.2, w: 0.1, h: 0.05, z: i + 1, cardKind: 'studio-place', text: `${name}\nA note about it.`, fields: { condition: 'ruined' } });
const stroke = (extra = {}) => ({ points: [{ x: 0.2, y: 0.3 }, { x: 0.3, y: 0.35 }], color: '#000', width: 2, ...extra });
const board = (strokes) => ({ id: 'map', projectId: 'doc', pageType: 'board', text: 'Map', boxes: [
  { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, land: { held: 'LAND', cover: 'WOODS', at: '1' } },
  ...NAMES.map(place),
  { id: 'pinned', kind: 'text', x: 0.5, y: 0.5, w: 0.1, h: 0.05, z: 40, text: 'ask Dan about tides' },
  { id: 'scale', kind: 'text', x: 0.8, y: 0.55, w: 0.1, h: 0.05, z: 41, text: "one day's ride #scale" },
], strokes });
const LETTER = stroke({ letter: { kind: 'label', a: { x: 0.6, y: 0.3 }, b: { x: 0.7, y: 0.3 }, text: 'MOVE THIS?', size: 0.02 } });
try {
  const M = lib('worldMap.ts');
  store.set('map', board([stroke(), LETTER]));
  store.set('one', { id: 'one', projectId: 'doc', orderIndex: 1, createdAt: '2', text: "They left Varn by night for Tern Light, past Glass Abbey and Orrin's Ford to Low Hallow. Ask Dan about tides." });
  let builds = { kind: 'map', board: { id: 'map', at: '1' } };
  const sec = () => ({ id: 'm', projectId: 'doc', text: '', pageSettings: { name: 'Map', builds } });
  const cast = () => M.mapCast(sec());
  const handed = () => cast().wish.places.map((p) => p.name);
  ok('M1 (OP11) five named of fourteen: five names at their pins, and nothing of the other nine', J(handed()) === J(['Varn', 'Tern Light', 'Glass Abbey', "Orrin's Ford", 'Low Hallow']) && !J(cast().wish).includes('Salt Marsh') && !J(cast().wish).includes('ruined'), cast().wish.places);
  const first = cast();
  ok('M2 (OP11) her label and her scale are left out until she lets them in', first.wish.labels.length === 0 && J(first.labels.map((l) => [l.text, l.on])) === J([['MOVE THIS?', false], ["one day's ride", false]]), first.labels);
  ok('M3 (OP11) the Card pinned to the Board is never listed nor handed', !J(first.wish).includes('Dan') && !J(first.places).includes('Dan') && !J(first.labels).includes('Dan'), [first.places.length, first.labels]);
  ok('M4 the land, her woods and her drawing go as they are; her lettering is words, not drawing', first.wish.held === 'LAND' && first.wish.cover === 'WOODS' && first.wish.drawing.length === 1 && !first.wish.drawing.some((s) => s.letter), first.wish.drawing);
  builds = { ...builds, cards: { pl1: { who: { in: false, at: '2' } }, scale: { who: { in: true, at: '2' } } } };
  store.set('two', { id: 'two', projectId: 'doc', orderIndex: 2, createdAt: '3', text: 'The Salt Marsh smelled of iron.' });
  store.set('map', board([stroke(), LETTER, stroke({ line: 'road' })]));
  ok('M5 (OP12) one taken off stays off, a sixth the Page now says joins, a road she draws is there', J(handed()) === J(['Varn', 'Glass Abbey', "Orrin's Ford", 'Low Hallow', 'Salt Marsh']) && cast().wish.drawing.some((s) => s.line === 'road'), [handed(), cast().wish.drawing.length]);
  ok('M6 what she let in is there: her scale, at its place', J(cast().wish.labels.map((l) => l.text)) === J(["one day's ride"]) && Math.abs(cast().wish.labels[0].x - 0.8) < 0.11, cast().wish.labels);
  const t1 = [cast().wish.title, cast().wish.turned];
  builds = { ...builds, title: { v: 'The Coast', at: '3' }, stands: { v: 'turned', at: '3' } };
  ok('M7 the title is her Project\'s name until she types one; Turned turns it', J(t1) === J(['The Salt Road', false]) && cast().wish.title === 'The Coast' && cast().wish.turned === true, [t1, cast().wish.title, cast().wish.turned]);
  const C = lib('carryBuilds.ts');
  const j = C.carryBuilds({ pageSettings: { builds: { ...builds, title: { v: 'Mine', at: '5' } } } }, { pageSettings: { builds: { ...builds, title: { v: 'Older', at: '4' }, stands: { v: 'upright', at: '6' } } } });
  ok('M8 two devices: the newer title and the newer turn are both kept', !!j && j.builds.title.v === 'Mine' && j.builds.stands.v === 'upright', j && j.builds);
} catch (e) { ok('M0 the modules load', false, String(e.stack || e.message).slice(0, 500)); }
const n = checks.filter(Boolean).length;
console.log(n === checks.length && checks.length === EXPECTED ? `MAP-SECTION VERIFY: PASS - ${n}/${EXPECTED}` : `MAP-SECTION VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`);
process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1);
