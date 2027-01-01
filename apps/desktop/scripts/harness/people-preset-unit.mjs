// PEOPLE AND HOUSES, THE PRESET'S KINDS (PRESETS-B; Fable, Dec 22, 12:50 pm, "go on B1"; studio-people-brief-dec22.md). Browserless: the real store/peopleKinds.ts, store/cardKinds.ts, the merge and the words,
// bundled with esbuild.
//   K1  onto a Board: the Person and House kinds with their fixed ids and fields; no Card is made and nothing else changes
//   K2  picked twice, it adds nothing
//   K3  her own kind named Person is left as it is, and only House is added
//   K4  her own kind named House is left as it is; the new Person's House field points at hers
//   K5  a Person kind she renamed is still hers: nothing is added for it
//   K6  two devices that each pick it on one Board end with one Person and one House
//   K7  Portrait, Crest and Seat are in the kinds but not drawn until they can be picked; a value one holds is shown; the field limit counts what is drawn
//   K9  a Board preset she saves from a People Board keeps the two kinds' fixed ids and their fields' (Fable, Dec 22: "they are the app's kinds, not hers"); her own kinds get new ids, as before
//   K8  the preset's own row: it asks nothing, deals no Card, has its words and its small map
//
// Run:  node apps/desktop/scripts/harness/people-preset-unit.mjs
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
const WANT = 9;

if (!fs.existsSync(path.join(SRC, 'store', 'peopleKinds.ts'))) {
  console.log('FAIL  src/store/peopleKinds.ts does not exist yet\n\nPEOPLE-PRESET-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
const res = await build({
  stdin: { contents: "export * from './store/peopleKinds';\nexport * from './store/cardKinds';\nexport * from './store/boxTombstones';\nexport * from './decks/people';\nexport { shapeFromBoard, boardFromShape } from './store/boardPreset';\nexport { CANONICAL_DECKS } from './store/lexicon/canonical/decks';", resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
});
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
const say = (k) => m.CANONICAL_DECKS[k] ?? `?${k}`;

const T1 = '2026-04-01T00:00:00.000Z', T2 = '2026-05-01T00:00:00.000Z';
const META = { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T1 };
const CARD = { id: 'a', kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.12, z: 1, text: 'Ser Odren', updatedAt: T1 };
const shape = (boxes, id) => (m.kindsOn(boxes).find((k) => k.id === id)?.fields ?? []).map((f) => `${f.id}|${f.name}|${f.type}|${f.to ?? ''}`);
const kindNames = (boxes) => m.kindsOn(boxes).map((k) => `${k.id}:${k.name}`);
// PARKED (PRESETS-B, Dec 22: Also Called is the Person's first field now; Nick's yes of 8:16 pm). The former line, verbatim:
//>const PERSON_SHAPE = ['parent|Parent|link|person', 'parent2|Other Parent|link|person', 'partner|Partner|link|person', 'house|House|link|house', 'born|Born|text|', 'portrait|Portrait|link|', 'bio|Bio|link|page'];
const PERSON_SHAPE = ['alsocalled|Also Called|text|', 'parent|Parent|link|person', 'parent2|Other Parent|link|person', 'partner|Partner|link|person', 'house|House|link|house', 'born|Born|text|', 'portrait|Portrait|link|', 'bio|Bio|link|page'];
const HOUSE_SHAPE = ['crest|Crest|link|', 'history|History|link|page', 'seat|Seat|link|'];
const run = (name, fn) => { try { const [pass, detail] = fn(); ok(name, pass, detail); } catch (e) { ok(name, false, `threw: ${e && e.message}`); } };
const own = (id, name) => m.withKind([CARD, META], { id, name }, T1);

const base = [CARD, META];
const made = m.withPeopleKinds(base, say, T2);

run('K1: the Person and House kinds arrive with their fixed ids and fields; no Card is made and nothing else changes', () => [
  J(kindNames(made)) === J(['person:Person', 'house:House']) && J(shape(made, 'person')) === J(PERSON_SHAPE) && J(shape(made, 'house')) === J(HOUSE_SHAPE)
    && made.length === 4 && made[0] === CARD && made[1] === META && made.slice(2).every((b) => b.kind === 'connection' && !b.connA && !b.connB && b.updatedAt === T2) && J(made.slice(2).map((b) => b.id)) === J(['kind-person', 'kind-house']),
  J({ kinds: kindNames(made), person: shape(made, 'person'), house: shape(made, 'house') })]);

run('K2: picked twice, it adds nothing', () => [m.withPeopleKinds(made, say, T2) === made, '']);

run('K3: her own kind named Person is left as it is, and only House is added', () => {
  const hers = own('k1', 'person');
  const next = m.withPeopleKinds(hers, say, T2);
  return [J(kindNames(next)) === J(['k1:person', 'house:House']) && J(shape(next, 'k1')) === J([]), J(kindNames(next))];
});

run('K4: her own kind named House is left as it is, and the new Person\'s House field points at hers', () => {
  const hers = own('k2', 'House');
  const next = m.withPeopleKinds(hers, say, T2);
  // PARKED (PRESETS-B, Dec 22: Also Called is first now). The former line, verbatim:
  //>return [J(kindNames(next)) === J(['k2:House', 'person:Person']) && shape(next, 'person')[3] === 'house|House|link|k2', J({ kinds: kindNames(next), person: shape(next, 'person') })];
  return [J(kindNames(next)) === J(['k2:House', 'person:Person']) && shape(next, 'person')[4] === 'house|House|link|k2', J({ kinds: kindNames(next), person: shape(next, 'person') })];
});

run('K5: a Person kind she renamed is still hers: nothing is added for it', () => {
  const renamed = m.renameKind(made, 'person', 'Folk', T2);
  const next = m.withPeopleKinds(renamed, say, T2);
  return [next === renamed, J(kindNames(next))];
});

run('K6: two devices that each pick it on one Board end with one Person and one House', () => {
  const a = m.withPeopleKinds(base, say, T1), b = m.withPeopleKinds(base, say, T2);
  const both = m.mergeBoxLists(a, b), other = m.mergeBoxLists(b, a);
  return [both.length === 4 && other.length === 4 && J(kindNames(both).sort()) === J(['house:House', 'person:Person']) && J(shape(both, 'person')) === J(PERSON_SHAPE), J(both.map((x) => x.id))];
});

// PARKED (PRESETS-B, B2, Dec 22: the two pickers are built, so the three fields are drawn). K7 as it was, verbatim:
//>run('K7: Portrait, Crest and Seat are not drawn until they can be picked; a value one holds is shown; the field limit counts what is drawn', () => {
//>  const drawn = m.fieldsOfKind(made, 'person').map((f) => f.id), house = m.fieldsOfKind(made, 'house').map((f) => f.id);
//>  const card = m.withCardKind(made, 'a', 'person');
//>  const rows = m.rowsOfCard(card, card.find((x) => x.id === 'a')).map((r) => r.id);
//>  const held = m.withCardValue(card, 'a', 'portrait', { e: 'board', b: 'pic' });
//>  const shown = m.rowsOfCard(held, held.find((x) => x.id === 'a')).map((r) => r.id);
//>  let more = made;
//>  for (let i = 1; i <= 7; i += 1) more = m.withField(more, 'person', { id: `x${i}`, name: `Own ${i}`, type: 'text' }, T2);
//>  const count = m.fieldsOfKind(more, 'person').length;
//>  // dragged past the place of the one not drawn, a field lands where she drops it, and the one not drawn keeps its place
//>  const moved = m.moveField(made, 'person', 'bio', 1, T2);
//>  const order = m.fieldsOfKind(moved, 'person').map((f) => f.id), kept = m.kindsOn(moved)[0].fields.map((f) => f.id);
//>  return [J(drawn) === J(['parent', 'parent2', 'partner', 'house', 'born', 'bio']) && J(house) === J(['history']) && J(rows) === J(drawn) && shown.includes('portrait') && count === 12 && m.MAX_FIELDS === 12
//>    && J(order) === J(['parent', 'bio', 'parent2', 'partner', 'house', 'born']) && kept[5] === 'portrait', J({ drawn, house, rows, shown, count, order, kept })];
//>});
// PARKED (PRESETS-B, Dec 22: Also Called is the Person's first field now). The former lines, verbatim:
//>run('K7 [B2 successor]: Portrait, Crest and Seat are drawn with their pickers; the field limit counts them', () => {
//>  const person = m.fieldsOfKind(made, 'person').map((f) => f.id), house = m.fieldsOfKind(made, 'house').map((f) => f.id);
//>  let more = made;
//>  for (let i = 1; i <= 7; i += 1) more = m.withField(more, 'person', { id: `x${i}`, name: `Own ${i}`, type: 'text' }, T2);
//>  const moved = m.moveField(made, 'person', 'bio', 1, T2);
//>  return [J(person) === J(['parent', 'parent2', 'partner', 'house', 'born', 'portrait', 'bio']) && J(house) === J(['crest', 'history', 'seat']) && m.fieldsOfKind(more, 'person').length === 12
//>    && J(m.fieldsOfKind(moved, 'person').map((f) => f.id)) === J(['parent', 'bio', 'parent2', 'partner', 'house', 'born', 'portrait']), J({ person, house })];
//>});
run('K7 [Also Called successor]: Also Called first, then the fields with their pickers; the field limit counts them', () => {
  const person = m.fieldsOfKind(made, 'person').map((f) => f.id), house = m.fieldsOfKind(made, 'house').map((f) => f.id);
  let more = made;
  for (let i = 1; i <= 7; i += 1) more = m.withField(more, 'person', { id: `x${i}`, name: `Own ${i}`, type: 'text' }, T2);
  const moved = m.moveField(made, 'person', 'bio', 1, T2);
  return [J(person) === J(['alsocalled', 'parent', 'parent2', 'partner', 'house', 'born', 'portrait', 'bio']) && J(house) === J(['crest', 'history', 'seat']) && m.fieldsOfKind(more, 'person').length === 12
    && J(m.fieldsOfKind(moved, 'person').map((f) => f.id)) === J(['alsocalled', 'bio', 'parent', 'parent2', 'partner', 'house', 'born', 'portrait']), J({ person, house })];
});

run('K8: the preset\'s own row asks nothing, deals no Card, has its words and its small map', () => {
  const p = m.PEOPLE_PRESET;
  const words = [p.nameTerm, p.lineTerm, p.makesTerm].map(say);
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> return [p.id === 'people-and-houses' && p.questions.length === 0 && p.deal({}).length === 0 && J(words) === J(['People and Houses', 'A Person Card and a House Card, linked into a family.', 'Adds two kinds of Card'])
  return [p.id === 'people-and-houses' && p.questions.length === 0 && p.deal({}).length === 0 && J(words) === J(['People and Houses', 'A note for a person and one for a house, linked into a family.', 'Adds two kinds of Note'])
    && p.map.boxes.length === 3 && p.map.threads.length >= 2, J({ words, map: p.map })];
});

run('K9: a Board preset she saves from a People Board keeps the two kinds\' fixed ids and their fields\'; her own kinds get new ids', () => {
  let n = 0;
  const board = m.withField(m.withKind(made, { id: 'k9', name: 'Ship' }, T2), 'k9', { id: 'f9', name: 'Captain', type: 'link', to: 'person' }, T2);
  const saved = m.shapeFromBoard(board, new Set());
  const next = m.boardFromShape(JSON.parse(J(saved)), () => `new-${n += 1}`, T2);
  const kinds = m.kindsOn(next);
  const ship = kinds.find((k) => k.name === 'Ship');
  // a shape saved before this (no fixed ids in it) still makes a Board, with new ids throughout
  const old = m.boardFromShape({ lanes: [], cards: [], kinds: [{ name: 'Person', fields: [{ name: 'Parent', type: 'link', to: 0 }] }] }, () => `old-${n += 1}`, T2);
  return [J(kindNames(next).filter((k) => !k.includes('Ship'))) === J(['person:Person', 'house:House']) && J(shape(next, 'person')) === J(PERSON_SHAPE) && J(shape(next, 'house')) === J(HOUSE_SHAPE)
    && !!ship && ship.id.startsWith('new-') && ship.fields[0].id.startsWith('new-') && ship.fields[0].to === 'person' && next.filter((b) => b.cardKindDef).every((b) => b.id === `kind-${b.cardKindDef.id}`)
    && m.kindsOn(old)[0].id.startsWith('old-') && m.kindsOn(old)[0].fields[0].id.startsWith('old-') && m.withPeopleKinds(next, say, T2) === next,
    J({ kinds: kindNames(next), person: shape(next, 'person'), ship })];
});

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nPEOPLE-PRESET-UNIT VERIFY: PASS (${checks.length} checks)` : `\nPEOPLE-PRESET-UNIT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
