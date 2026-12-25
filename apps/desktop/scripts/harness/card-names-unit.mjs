// ONE RULE FOR "THE SAME NAME" (PRESETS-B; Fable, Dec 22; place-card-brief-dec22.md section 1). Browserless: the real store/cardNames.ts bundled with esbuild.
//   N1  capitals don't count; a leading "The" doesn't count; straight and curly apostrophes are one; an accent typed two ways is one letter
//   N2  Also Called: each of its names, split at commas, by the same rule; a renamed field still counts, a field of her own counts by its name, a removed one says nothing
//   N3  nothing looser: MAREN is not Maren Oake, VARNE is not Varn, part of a name is not the name, an empty word names nobody
//   N4  two Cards with one name both come back, each with its Board; those named by their own name stand before those found in Also Called
//   N5  only live Cards of words: a Card in the Trash, a purged one, a Card with no words and a connection are not names
//   N6  reading writes nothing
//   N7  a picture's caption is not a name: a Card that holds a picture and has no kind; with a kind it is one (Fable, Dec 24, 3:48 pm)
//
// Run:  node apps/desktop/scripts/harness/card-names-unit.mjs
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

if (!fs.existsSync(path.join(SRC, 'store', 'cardNames.ts'))) {
  console.log('FAIL  src/store/cardNames.ts does not exist yet\n\nCARD-NAMES-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
const res = await build({
  stdin: { contents: "export * from './store/cardNames';", resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
});
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const T = '2026-04-01T00:00:00.000Z';
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.12, z: 1, text, updatedAt: T, ...extra });
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
const text = (id, name, extra = {}) => ({ id, name, type: 'text', ...extra });
const PERSON = def('person', 'Person', [text('alsocalled', 'Also Called'), text('born', 'Born')]);
const PLACE = def('studio-place', 'Place', [text('alsocalled', 'Known As')]);   // renamed
const HERS = def('k1', 'Ship', [text('f1', 'Also called')]);   // a field she made
const GONE = def('k2', 'Beast', [text('alsocalled', 'Also Called', { hidden: true })]);   // a field she removed
const board = (id, ...boxes) => ({ id, boxes: [...boxes, PERSON, PLACE, HERS, GONE] });
const run = (name, fn) => { try { const [pass, detail] = fn(); ok(name, pass, detail); } catch (e) { ok(name, false, `threw: ${e && e.message}`); } };
const who = (word, boards) => m.cardsNamed(word, m.namedCards(boards)).map((n) => `${n.board}/${n.card.id}`);

const ONE = [board('a',
  card('quay', 'The Quay', { cardKind: 'studio-place' }),
  card('oson', 'O’Son of Varn'),
  card('rene', 'René'),   // e and a combining accent
  card('maren', 'Maren Oake\nHarbourmaster of the flood year.', { cardKind: 'person', fields: { alsocalled: 'Harbourmaster, the Elder,  Mother  Maren' } }),
  card('varn', 'Varn', { cardKind: 'studio-place', fields: { alsocalled: 'Old Town' } }),
  card('tide', 'Tide Runner', { cardKind: 'k1', fields: { f1: 'The Gull' } }),
  card('wyrm', 'Wyrm', { cardKind: 'k2', fields: { alsocalled: 'Deep One' } }),
)];

run('N1: capitals, a leading "The", curly and straight apostrophes, an accent typed two ways', () => {
  const got = [who('QUAY', ONE), who('the quay', ONE), who("O'SON OF VARN", ONE), who('RENÉ', ONE), who('  the   Varn ', ONE)];
  return [J(got) === J([['a/quay'], ['a/quay'], ['a/oson'], ['a/rene'], ['a/varn']]), J(got)];
});

run('N2: Also Called, each name split at commas; renamed or her own field counts; a removed one says nothing; the first line is the name, not the words', () => {
  const got = [who('HARBOURMASTER', ONE), who('Elder', ONE), who('mother maren', ONE), who('old town', ONE), who('gull', ONE), who('deep one', ONE), who('Harbourmaster of the flood year.', ONE)];
  return [J(got) === J([['a/maren'], ['a/maren'], ['a/maren'], ['a/varn'], ['a/tide'], [], []]), J(got)];
});

run('N3: nothing looser: part of a name, a longer name, a near spelling and an empty word name nobody', () => {
  const got = [who('MAREN', ONE), who('VARNE', ONE), who('Oake', ONE), who('Maren Oake Senior', ONE), who('', ONE), who('  ', ONE), who('the', ONE)];
  return [J(got) === J([[], [], [], [], [], [], []]), J(got)];
});

run('N4: two Cards with one name both come back with their Boards; own names stand before Also Called', () => {
  const two = [board('a', card('t1', 'Tam Oake'), card('old', 'Ser Odren', { cardKind: 'person', fields: { alsocalled: 'Tam Oake' } })), board('b', card('t2', 'Tam Oake'))];
  const got = who('TAM OAKE', two);
  return [J(got) === J(['a/t1', 'b/t2', 'a/old']), J(got)];
});

run('N5: only live Cards of words are names', () => {
  const boards = [board('a', card('binned', 'Ilse', { deletedAt: T }), card('purged', 'Ilse', { purgedAt: T }), card('blank', '   \n'), { id: 'line', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, text: 'Ilse' }, card('live', '## Ilse')), { id: 'none', boxes: null }];
  const got = [who('ilse', boards), m.namedCards(boards).map((n) => n.card.id)];
  return [J(got) === J([['a/live'], ['live']]), J(got)];
});

run('N6: reading writes nothing', () => {
  const before = J(ONE);
  who('Harbourmaster', ONE);
  return [J(ONE) === before, ''];
});

run('N7: a picture’s caption is not a name; a picture Card she gave a kind still is', () => {
  const boards = [board('a', card('photo', 'Varn from the water', { file: 'f1' }), card('place', 'Varn', { cardKind: 'studio-place', file: 'f2' }))];
  const got = [m.namedCards(boards).map((n) => n.card.id), who('Varn from the water', boards), who('Varn', boards)];
  return [J(got) === J([['place'], [], ['a/place']]), J(got)];
});

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nCARD-NAMES-UNIT VERIFY: PASS (${checks.length} checks)` : `\nCARD-NAMES-UNIT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
