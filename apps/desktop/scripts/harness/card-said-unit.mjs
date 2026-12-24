// MENTIONED IN IS WHERE DID I SAY THAT?, GROWN: WHICH CARDS SAY THE NAME (MOBILE-B; Fable, Dec 24, links-web-index-brief-dec24.md C). Browserless: the real store/cardSaid.ts bundled with esbuild.
// Pure: her Cards' own words and their fields, read by the same rules as her Pages (store/mentions.ts). Nothing is written.
//   K1  a Card that names it in its words or in a field is listed, with its Board; the Card itself is not
//   K2  the app's one rule: Also Called counts, a first name alone does not, a longer name keeps its own words
//   K3  another Card's Also Called is its own name, not a mention; a Card of the same name is listed for what it says, not for its name
//   K4  a Source Card, a drawing and a Card she took away are not read
//   K5  each sentence once, every name in it marked
//   K6  a field that holds the Card ties them, either way round
//   K7  reading writes nothing
//
// Run:  node apps/desktop/scripts/harness/card-said-unit.mjs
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
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const J = (v) => JSON.stringify(v);
const WANT = 7;
if (!fs.existsSync(path.join(SRC, 'store', 'cardSaid.ts'))) {
  console.log('FAIL  src/store/cardSaid.ts does not exist yet\n\nCARD-SAID-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
const res = await build({ stdin: { contents: "export * from './store/cardSaid';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const card = (id, text, kind, extra = {}) => ({ id, kind: 'text', x: 0, y: 0, w: 0.2, h: 0.1, z: 1, text, ...(kind ? { cardKind: kind } : {}), ...extra });
const ALSO = { id: 'alsocalled', name: 'Also Called', type: 'text' };
const PEOPLE = { id: 'b1', name: 'People', boxes: [def('person', 'Person', [ALSO, { id: 'home', name: 'Home', type: 'link' }, { id: 'wants', name: 'Wants', type: 'text' }]),
  card('jory', 'Jory Oake\nJory Oake keeps the oar.', 'person', { fields: { alsocalled: 'Ferryman' } }),
  card('maren', 'Maren Oake\nJory Oake is her brother. Ask the Ferryman, or Jory.', 'person', { fields: { wants: 'To see Jory Oake again.' } }),
  card('nan', 'Nan\nCooks.', 'person', { fields: { alsocalled: 'Ferryman', home: { e: 'b2', b: 'inn' } } }),
  card('twin', 'Jory Oake\nA boat. Jory Oake built it.', 'person'),
  card('gone', 'Gone\nJory Oake.', 'person', { deletedAt: '2026-04-01T00:00:00.000Z' }),
  card('src', 'A Ledger\nJory Oake.', 'source'),
  { id: 'ink', kind: 'ink', x: 0, y: 0, w: 0.1, h: 0.1, z: 1, strokes: [] },
] };
const OTHER = { id: 'b2', name: 'Things', boxes: [def('object', 'Object'), card('oar', "The Oar\nJory Oake's oar. It is Jory Oake who rows, says Jory Oake.", 'object'), card('inn', 'The Salt Inn\nShut.', 'object'), card('long', 'Songs\nThe Ballad of Jory Oake Junior.', 'object'),
  card('junior', 'Jory Oake Junior\nSings.', 'object'), card('loose', 'A scrap about the Ferryman.', '')] };
const BOARDS = [PEOPLE, OTHER];
const before = J(BOARDS);
const said = () => m.cardsSaying(BOARDS, 'b1', 'jory');
const run = (name, fn) => { try { const [pass, detail] = fn(); ok(name, pass, detail); } catch (e) { ok(name, false, String(e && e.stack || e)); } };
const of = (id) => said().find((r) => r.card === id);

run('K1 a Card that names it in its words or a field, with its Board, and not the Card itself', () => {
  const ids = said().map((r) => r.card);
  return [ids.includes('maren') && ids.includes('oar') && !ids.includes('jory') && of('oar').boardName === 'Things' && of('oar').name === 'The Oar' && of('maren').lines.some((l) => l.sentence === 'To see Jory Oake again.'), J(ids)];
});
run('K2 Also Called counts, a first name alone does not, a longer name keeps its words', () => {
  const marks = of('maren').lines.map((l) => l.sentence);
  return [marks.includes('Ask the Ferryman, or Jory.') && of('maren').lines.find((l) => l.sentence.startsWith('Ask')).marks.length === 1 && !of('long') && !!of('loose'), J([marks, of('long'), of('loose')])];
});
run('K3 another Card\'s Also Called is no mention, and a Card of the same name is listed for what it says', () => {
  const twin = of('twin');
  return [!of('nan') && !!twin && J(twin.lines.map((l) => l.sentence)) === J(['Jory Oake built it.']), J([of('nan'), twin])];
});
run('K4 a Source Card, a drawing and a Card taken away are not read', () => { const ids = said().map((r) => r.card); return [!ids.includes('src') && !ids.includes('gone') && !ids.includes('ink'), J(ids)]; });
run('K5 each sentence once, every name in it marked', () => {
  const lines = of('oar').lines;
  return [lines.length === 2 && lines[1].marks.length === 2 && lines[1].sentence.slice(...lines[1].marks[0]) === 'Jory Oake', J(lines.map((l) => [l.sentence, l.marks]))];
});
run('K6 a field that holds a Card ties them, either way round', () => {
  const got = [m.fieldTied(BOARDS, ['b1', 'nan'], ['b2', 'inn']), m.fieldTied(BOARDS, ['b2', 'inn'], ['b1', 'nan']), m.fieldTied(BOARDS, ['b1', 'jory'], ['b2', 'oar'])];
  return [J(got) === J([true, true, false]), J(got)];
});
run('K7 reading writes nothing', () => { said(); return [J(BOARDS) === before, '']; });

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nCARD-SAID-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
