// WHAT DID YOU LEAVE OPEN? (PRESETS-B; silhouettes-build-brief-dec23.md, section 4). Browserless: the real store/leftOpen.ts with the app's own kinds, bundled.
//   L1  a Person, a House, a Place and an Event each have their questions, hung on the line's fixed id, in the Card's order
//   L2  a line she filled has none; with every line filled there is nothing to ask
//   L3  a line she added herself is asked by its own name; a renamed line keeps the app's question
//   L4  every other Card is not asked at all
//   L5  asking changes nothing on the Board
// Run:  node apps/desktop/scripts/harness/left-open-unit.mjs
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
const WANT = 5;
if (!fs.existsSync(path.join(SRC, 'store', 'leftOpen.ts'))) { console.log('FAIL  src/store/leftOpen.ts does not exist yet\n\nLEFT-OPEN-UNIT VERIFY: FAIL - 1/1 failed'); process.exit(1); }

const res = await build({
  stdin: { contents: "export * from './store/leftOpen';\nexport { withPeopleKinds, withPlaces } from './store/peopleKinds';\nexport { eventKindDef } from './store/eventKind';\nexport { withKind, withKindDef, withCardKind, withCardValue, withField, renameField } from './store/cardKinds';", resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
});
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const T = '2026-04-01T00:00:00.000Z';
const say = (k) => k;   // a word is its own term here: the check reads which question, not its English
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text, updatedAt: T, ...extra });
let boxes = [card('p', 'Ilse'), card('h', 'Glass Abbey'), card('pl', 'Varn'), card('e', 'The flood'), card('n', 'A thought')];
boxes = m.withPeopleKinds(boxes, say, T);
boxes = m.withPlaces(boxes, say, T);
boxes = m.withKindDef(boxes, m.eventKindDef('Event', 'When'), T);
for (const [id, kind] of [['p', 'person'], ['h', 'house'], ['pl', 'studio-place'], ['e', 'event']]) boxes = m.withCardKind(boxes, id, kind);
const of = (id, bx = boxes) => m.leftOpen(bx, bx.find((b) => b.id === id), say);
const list = (q) => (q ? [q.portrait ?? null, ...q.lines.map((l) => [l.id, l.ask])] : null);

ok('L1: each kind has its questions on the fixed ids, in the Card\'s order', J(list(of('p'))) === J(['openPortrait', ['alsocalled', 'openAlsoCalled'], ['parent', 'openParent'], ['parent2', 'openParent2'], ['partner', 'openPartner'], ['house', 'openHouse'], ['born', 'openWhen'], ['bio', 'openBio']])
  && J(list(of('h'))) === J(['openCrest', ['history', 'openHistoryHouse'], ['seat', 'openSeat']])
  && J(list(of('pl'))) === J(['openPicture', ['alsocalled', 'openAlsoCalled'], ['size', 'openSize'], ['condition', 'openCondition'], ['terrain', 'openTerrain'], ['weather', 'openWeather'], ['history', 'openHistoryPlace']])
  && J(list(of('e'))) === J([null, ['when', 'openWhen']]), J([list(of('p')), list(of('h')), list(of('pl')), list(of('e'))]));

let full = m.withCardValue(boxes, 'e', 'when', 'Ledger 398');
let half = m.withCardValue(boxes, 'p', 'born', '  '), some = m.withCardValue(m.withCardValue(boxes, 'p', 'born', 'Ledger 391'), 'p', 'house', { e: 'b', b: 'h' });
ok('L2: a line she filled has none; blank is empty; all filled, nothing to ask', of('e', full)?.lines.length === 0 && !of('e', full)?.portrait && of('p', half).lines.some((l) => l.id === 'born') && !of('p', some).lines.some((l) => l.id === 'born' || l.id === 'house'), J([list(of('e', full)), list(of('p', some))]));

let hers = m.withField(boxes, 'person', { id: 'f-h', name: 'Height', type: 'text' }, T);
hers = m.renameField(hers, 'person', 'born', 'Born In', T);
const q = of('p', hers);
ok('L3: a line she added is asked by its own name; a renamed one keeps its question', q.lines.find((l) => l.id === 'f-h')?.ask === 'Height?' && q.lines.find((l) => l.id === 'born')?.ask === 'openWhen', J(list(q)));

ok('L4: a Card of no kind, or of a kind of hers, is not asked at all', of('n') === null && of('n', m.withCardKind(m.withKind(boxes, { id: 'k-h', name: 'Ship' }, T), 'n', 'k-h')) === null, J([of('n')]));
const before = J(boxes); of('p'); of('pl');
ok('L5: asking changes nothing on the Board', J(boxes) === before);

const failed = checks.filter((c) => !c.pass);
const good = !failed.length && checks.length === WANT;
console.log(`\nLEFT-OPEN-UNIT VERIFY: ${good ? `PASS (${checks.length} checks)` : `FAIL - ${failed.length}/${checks.length} failed`}`);
process.exit(good ? 0 : 1);
