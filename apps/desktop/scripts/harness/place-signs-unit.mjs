// A PLACE ON THE LAND IS A SIGN AND A NAME (PRESETS-B; terrain-build-brief-dec23.md, part F). Browserless: the real store/placeSigns.ts with TUTOR-B's land arithmetic, bundled.
//   S1  which Cards: a Place Card standing on a kept land's sheet; no other Card, none off the sheet, and nothing on a Map with no land
//   S2  her #scale Card on a land is her words with no box
//   S3  the sign is told by its Size line: two, four, six, nine squares; a tower, a bridge, a ruin; a plain square for a word it does not know or none
//   S4  the name keeps off the coast where it can (the names are MOBILE-B's plan, studio/map/zoomPlan.ts)
//   S6  zoomed out, small places are dots and two names never touch
//   S5  nothing is moved and nothing new is saved: the Board is byte for byte the same after asking
// Run:  node apps/desktop/scripts/harness/place-signs-unit.mjs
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
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 700)}]` : ''}`); };
const J = (v) => JSON.stringify(v);
const WANT = 6;
if (!fs.existsSync(path.join(SRC, 'store', 'placeSigns.ts'))) { console.log('FAIL  src/store/placeSigns.ts does not exist yet\n\nPLACE-SIGNS-UNIT VERIFY: FAIL - 1/1 failed'); process.exit(1); }

const res = await build({
  stdin: { contents: "export * from './store/placeSigns';\nexport { hold, W, H, SEA } from './studio/land/land';", resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
});
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

// a land: the west half is land, the east half sea
const z = new Uint8Array(m.W * m.H);
for (let y = 0; y < m.H; y += 1) for (let x = 0; x < m.W; x += 1) z[y * m.W + x] = x < m.W / 2 ? m.SEA + 40 : m.SEA - 40;
const held = m.hold({ shape: 'coast', side: 'east', z });
const T = '2026-04-01T00:00:00.000Z';
const meta = (land) => ({ id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, boardKind: 'map', ...(land ? { land: { held: land, at: T } } : {}) });
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.2, y: 0.2, w: 0.14, h: 0.08, z: 1, text, updatedAt: T, ...extra });
const PLACE = def('studio-place', 'Place', [{ id: 'size', name: 'Size', type: 'text' }]);
const HERS = def('k1', 'Place', [{ id: 'f9', name: 'size', type: 'text' }]);
const boxes = [meta(held), PLACE, HERS,
  card('varn', 'Varn #varn\nThe harbour town.', { cardKind: 'studio-place', fields: { size: 'Town' } }),
  card('tern', 'Tern Light', { cardKind: 'k1', fields: { f9: 'tower' }, x: 0.8, y: 0.3 }),
  card('note', 'A thought', {}),
  card('off', 'Far away', { cardKind: 'studio-place', x: 1.2 }),
  card('low', 'Under the sheet', { cardKind: 'studio-place', y: 0.7 }),
  card('scale', 'One day’s ride #scale', { x: 0.7, y: 0.5 }),
];
const before = J(boxes);
const signs = () => boxes.filter((b) => b.kind === 'text').map((b) => [b.id, m.placeSign(boxes, b)]);
const got = Object.fromEntries(signs());
ok('S1: a Place Card on a kept land\'s sheet; no other Card, none off the sheet, nothing without a land', got.varn?.kind === 'town' && got.varn?.name === 'Varn' && got.tern?.kind === 'tower' && !got.note && !got.off && !got.low && !m.placeSign([meta(''), PLACE, boxes[3]], boxes[3]) && !m.placeSign([meta(null), PLACE, boxes[3]], boxes[3]), J(got));
ok('S2: her #scale Card on a land is her words with no box', got.scale?.kind === 'words' && got.scale?.name === 'One day’s ride', J(got.scale));
const words = ['hamlet', 'Village', ' town ', 'CITY', 'great city', 'few buildings', 'tower', 'bridge', 'ruin', 'one building', 'moon', '', undefined];
const want = ['hamlet', 'village', 'town', 'city', 'city', 'hamlet', 'tower', 'bridge', 'ruin', 'plain', 'plain', 'plain', 'plain'];
const squares = (k) => m.signShapes(k).filter((s) => s.what === 'square').length;
ok('S3: told by its Size line - two, four, six, nine squares; tower, bridge, ruin; else a plain square', J(words.map((w) => m.signKind(w))) === J(want) && J(['hamlet', 'village', 'town', 'city', 'plain'].map(squares)) === J([2, 4, 6, 9, 1]) && m.signShapes('bridge').length > 0 && m.signShapes('ruin').some((s) => s.dash), J({ kinds: words.map((w) => m.signKind(w)), squares: ['hamlet', 'village', 'town', 'city', 'plain'].map(squares) }));
// the names are MOBILE-B's plan (studio/map/zoomPlan.ts): never touching, and here also off the coast where they can. The coast runs down x = 0.5
const at = (id, x, y, size) => card(id, 'Harbour ' + id, { cardKind: 'studio-place', fields: { size }, x, y });
const planOf = (places, zoom) => m.planPlaces([meta(held), PLACE, ...places], 1200, zoom);
const near = planOf([at('inland', 0.2, 0.3, 'town'), at('west', 0.47, 0.15, 'town'), at('sea', 0.53, 0.45, 'town')], 1);
const sides = Object.fromEntries(['inland', 'west', 'sea'].map((id) => [id, near.get(id)?.name?.anchor ?? null]));
ok('S4: a name stands to the right, or to the left where the right would lie across the coast', sides.inland === 'start' && sides.west === 'end' && sides.sea === 'start', J(sides));
const far = planOf([at('a', 0.2, 0.3, 'town'), at('b', 0.215, 0.3, 'town'), at('h', 0.35, 0.45, 'hamlet')], 0.64);
const box = (id) => { const e = far.get(id), n = e?.name; if (!n) return null; const w = ('Harbour ' + id).length * 16 * 0.6 / 0.64, x0 = n.anchor === 'start' ? n.dx : n.anchor === 'end' ? n.dx - w : n.dx - w / 2, cx = (id === 'a' ? 0.2 : 0.215) * 1200; return [cx + x0, 0.3 * 1200 + n.dy - 16, cx + x0 + w, 0.3 * 1200 + n.dy]; };
const [ba, bb] = [box('a'), box('b')];
ok('S6: zoomed out, a hamlet is a dot and names do not touch', far.get('h')?.dot === true && !far.get('h')?.name && !!far.get('a')?.name && (!ba || !bb || ba[2] <= bb[0] || bb[2] <= ba[0] || ba[3] <= bb[1] || bb[3] <= ba[1]), J({ h: far.get('h'), ba, bb }));
ok('S5: asking moves nothing and saves nothing', J(boxes) === before);

const failed = checks.filter((c) => !c.pass);
const good = !failed.length && checks.length === WANT;
console.log(`\nPLACE-SIGNS-UNIT VERIFY: ${good ? `PASS (${checks.length} checks)` : `FAIL - ${failed.length}/${checks.length} failed`}`);
process.exit(good ? 0 : 1);
