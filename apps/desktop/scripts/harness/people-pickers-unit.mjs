// THE TWO PICKERS, WHAT THEY LIST (PRESETS-B; B2; Fable, Dec 22, 3:57 pm: "A picture field lists the pictures on this Board; a place can be chosen from another Board of the Project"). Browserless: the real
// store/peoplePickers.ts bundled with esbuild.
//   K1  the pictures of a Board: its live Cards with a picture, never a Card in the Trash, never the Card asking
//   K2  its places: live Cards of a kind named Place (Studio's found places too), not of other kinds
//   K3  the other Boards of the Project: only those that hold a place, each with its places
//   K4  which of the preset's fields are pictures and which a place, by their fixed ids
//
// Run:  node apps/desktop/scripts/harness/people-pickers-unit.mjs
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
const WANT = 4;

if (!fs.existsSync(path.join(SRC, 'store', 'peoplePickers.ts'))) {
  console.log('FAIL  src/store/peoplePickers.ts does not exist yet\n\nPEOPLE-PICKERS-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
const res = await build({
  stdin: { contents: "export * from './store/peoplePickers';", resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
});
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const T = '2026-04-01T00:00:00.000Z';
const card = (id, extra = {}) => ({ id, kind: 'text', x: 0, y: 0, w: 1, h: 1, z: 1, text: id, updatedAt: T, ...extra });
const def = (id, name) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields: [] } });
const HERE = [
  card('me', { file: 'file:self' }), card('p1', { file: 'file:one' }), card('p2', { file: 'file:two' }), card('gone', { file: 'file:x', deletedAt: T }), card('words'),
  { id: 'ink', kind: 'ink', x: 0, y: 0, w: 1, h: 1, z: 2, file: 'file:ink' },
  card('town', { cardKind: 'k1' }), card('found', { cardKind: 'studio-place' }), card('who', { cardKind: 'person' }), def('k1', '  PLACE '), def('person', 'Person'),
];
const ids = (list) => list.map((x) => x.id);

ok('K1: the pictures of a Board are its live Cards with a picture, not the Card asking', J(ids(m.picturesOn(HERE, 'me'))) === J(['p1', 'p2']), J(ids(m.picturesOn(HERE, 'me'))));
ok('K2: its places are the live Cards of a kind named Place, Studio\'s found places too', J(ids(m.placesOn(HERE, 'me'))) === J(['town', 'found']), J(ids(m.placesOn(HERE, 'me'))));
const others = m.otherPlaces([{ id: 'map', title: 'The Map', boxes: [card('varn', { cardKind: 'pl' }), card('x'), def('pl', 'Place')] }, { id: 'empty', title: 'Nothing', boxes: [card('y')] }, { id: 'none', title: 'No boxes' }]);
ok('K3: the other Boards are only those that hold a place, each with its places', J(others.map((b) => [b.id, b.title, ids(b.places)])) === J([['map', 'The Map', ['varn']]]), J(others));
ok('K4: Portrait and Crest are picture fields, Seat a place field, by their ids; a field of her own is neither', m.isPictureField('portrait') && m.isPictureField('crest') && !m.isPictureField('seat') && m.isPlaceField('seat') && !m.isPlaceField('crest') && !m.isPictureField('k3f9') && !m.isPlaceField('house'));

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nPEOPLE-PICKERS-UNIT VERIFY: PASS (${checks.length} checks)` : `\nPEOPLE-PICKERS-UNIT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(clean ? 0 : 1);
